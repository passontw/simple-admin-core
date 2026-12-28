package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"net/http"
	"time"

	"go.uber.org/fx"

	"github.com/zeromicro/go-zero/core/conf"
	"github.com/zeromicro/go-zero/core/logx"

	"github.com/suyuan32/simple-admin-core/internal/fxapp"
	"github.com/suyuan32/simple-admin-core/ws/internal/config"
	"github.com/suyuan32/simple-admin-core/ws/internal/hub"
	"github.com/suyuan32/simple-admin-core/ws/internal/server"
)

const shutdownTimeout = 10 * time.Second

var configFile = flag.String("f", "etc/core.yaml", "the config file")

// loadedConfig 與 go-zero 的 service.ServiceConf 等價：ws 不使用 go-zero rest，自行補上 Name、Log。
type loadedConfig struct {
	config.Config
	Name string
	Log  logx.LogConf
}

// ws 不使用 go-zero rest：rest 的 Timeout 會中斷長連線，因此搭配標準庫 net/http，
// 並以 fx.Lifecycle 取代手刻的 signal.NotifyContext，統一與其他服務的管理方式一致。
// Module 是 ws 服務的 fx 模組：設定、依賴、伺服器啟停都在這裡宣告。
var Module = fx.Module("ws",
	fx.Provide(loadConfig, hub.New, newWSServer, newHTTPServer),
	fx.Invoke(run),
)

func main() {
	flag.Parse()

	fx.New(fx.NopLogger, fx.StopTimeout(shutdownTimeout), Module).Run()
}

func loadConfig() loadedConfig {
	var c loadedConfig
	conf.MustLoad(*configFile, &c, conf.UseEnv())
	fxapp.SetUpLogging(c.Name, c.Log)
	return c
}

func newWSServer(c loadedConfig, connectionHub *hub.Hub) *server.Server {
	originPatterns, err := config.ParseAllowedOrigins(c.AllowedOrigins)
	logx.Must(err)
	return server.New(connectionHub, originPatterns)
}

func newHTTPServer(c loadedConfig, wsServer *server.Server) *http.Server {
	return &http.Server{
		Addr:              c.Addr(),
		Handler:           wsServer.Handler(),
		ReadHeaderTimeout: 10 * time.Second,
	}
}

func run(lc fx.Lifecycle, c loadedConfig, connectionHub *hub.Hub, wsServer *server.Server, httpServer *http.Server) {
	fxapp.Hook(lc, func() {
		fmt.Printf("Starting server at %s...\n", c.Addr())
		if err := httpServer.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			logx.Must(err)
		}
	}, func(ctx context.Context) error {
		// 關閉順序：先關 hub（踢掉所有連線並拒絕新連線）、再關 http server、最後等待連線迴圈收尾。
		connectionHub.Close()
		if err := httpServer.Shutdown(ctx); err != nil && !errors.Is(err, http.ErrServerClosed) {
			logx.Errorw("http server shutdown", logx.Field("detail", err.Error()))
		}
		if err := wsServer.Wait(ctx); err != nil {
			logx.Errorw("websocket connections did not close in time", logx.Field("detail", err.Error()))
		}
		return nil
	})
}
