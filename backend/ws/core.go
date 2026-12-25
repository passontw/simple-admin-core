package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	"github.com/zeromicro/go-zero/core/conf"
	"github.com/zeromicro/go-zero/core/logx"

	"github.com/suyuan32/simple-admin-core/internal/logsanitizer"
	"github.com/suyuan32/simple-admin-core/ws/internal/config"
	"github.com/suyuan32/simple-admin-core/ws/internal/hub"
	"github.com/suyuan32/simple-admin-core/ws/internal/server"
)

const shutdownTimeout = 10 * time.Second

var configFile = flag.String("f", "etc/core.yaml", "the config file")

// ws 不使用 go-zero rest：rest 的 Timeout 會中斷長連線，因此以標準庫 net/http 搭配優雅關閉。
func main() {
	flag.Parse()

	var c struct {
		config.Config
		Name string
		Log  logx.LogConf
	}
	conf.MustLoad(*configFile, &c, conf.UseEnv())

	logConf := c.Log
	if len(logConf.ServiceName) == 0 {
		logConf.ServiceName = c.Name
	}
	logsanitizer.MustSetUp(logConf)

	originPatterns, err := config.ParseAllowedOrigins(c.AllowedOrigins)
	logx.Must(err)

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	connectionHub := hub.New()
	wsServer := server.New(connectionHub, originPatterns)
	httpServer := &http.Server{
		Addr:              c.Addr(),
		Handler:           wsServer.Handler(),
		ReadHeaderTimeout: 10 * time.Second,
	}

	serveErr := make(chan error, 1)
	go func() {
		fmt.Printf("Starting server at %s...\n", c.Addr())
		serveErr <- httpServer.ListenAndServe()
	}()

	select {
	case err := <-serveErr:
		logx.Must(err)
	case <-ctx.Done():
	}

	shutdownCtx, cancel := context.WithTimeout(context.Background(), shutdownTimeout)
	defer cancel()

	connectionHub.Close()
	if err := httpServer.Shutdown(shutdownCtx); err != nil && !errors.Is(err, http.ErrServerClosed) {
		logx.Errorw("http server shutdown", logx.Field("detail", err.Error()))
	}
	if err := wsServer.Wait(shutdownCtx); err != nil {
		logx.Errorw("websocket connections did not close in time", logx.Field("detail", err.Error()))
	}
}
