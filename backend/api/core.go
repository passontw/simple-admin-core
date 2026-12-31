package main

import (
	"context"
	_ "embed"
	"flag"
	"fmt"
	"net/http"

	"go.uber.org/fx"

	"github.com/zeromicro/go-zero/rest"
	"github.com/zeromicro/go-zero/rest/httpx"
	"github.com/zeromicro/go-zero/rest/router"

	"github.com/suyuan32/simple-admin-core/api/internal/config"
	"github.com/suyuan32/simple-admin-core/api/internal/handler"
	"github.com/suyuan32/simple-admin-core/api/internal/messages"
	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/internal/errorresponse"
	"github.com/suyuan32/simple-admin-core/internal/fxapp"
	"github.com/suyuan32/simple-admin-core/internal/swaggerui"
)

var configFile = flag.String("f", "etc/core.yaml", "the config file")

//go:embed swagger/swagger.json
var swaggerJSON []byte

// Module 是 api 服務的 fx 模組：設定、依賴、伺服器啟停都在這裡宣告。
var Module = fx.Module("api",
	fx.Provide(loadConfig, svc.NewServiceContext, newServer),
	fx.Invoke(registerHandlersAndRun),
)

func main() {
	flag.Parse()

	fx.New(fx.NopLogger, Module).Run()
}

func loadConfig() config.Config {
	var c config.Config
	fxapp.MustLoadConfig(*configFile, &c)

	fxapp.SetUpLogging(c.Name, c.Log)

	return c
}

func newServer(c config.Config) *rest.Server {
	translator := messages.Translator{}
	httpx.SetErrorHandlerCtx(errorresponse.NewErrorHandler(translator))

	return rest.MustNewServer(c.RestConf,
		rest.WithRouter(errorresponse.NewRouter(router.NewRouter(), translator)),
		rest.WithUnauthorizedCallback(errorresponse.NewUnauthorizedCallback(translator)))
}

func registerHandlersAndRun(lc fx.Lifecycle, c config.Config, server *rest.Server, ctx *svc.ServiceContext) {
	handler.RegisterHandlers(server, ctx)
	registerSwagger(server)

	fxapp.Hook(lc, server.Start, func(context.Context) error {
		server.Stop()
		return nil
	})

	fmt.Printf("Starting server at %s:%d...\n", c.Host, c.Port)
}

// registerSwagger 掛載 Swagger UI，文件版號會換成實際的建置版號。
func registerSwagger(server *rest.Server) {
	server.AddRoute(rest.Route{
		Method:  http.MethodGet,
		Path:    "/swagger/doc.json",
		Handler: swaggerui.SpecHandler(swaggerJSON, func() string { return config.AppVersion }),
	})
	server.AddRoute(rest.Route{
		Method:  http.MethodGet,
		Path:    "/swagger",
		Handler: swaggerui.PageHandler("api", "/swagger/doc.json"),
	})
}
