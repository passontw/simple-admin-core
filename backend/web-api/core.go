package main

import (
	"context"
	_ "embed"
	"flag"
	"fmt"
	"net/http"

	"go.uber.org/fx"

	"github.com/suyuan32/simple-admin-core/internal/errorresponse"
	"github.com/suyuan32/simple-admin-core/internal/fxapp"
	"github.com/suyuan32/simple-admin-core/internal/fxrpc"
	"github.com/suyuan32/simple-admin-core/internal/swaggerui"
	"github.com/suyuan32/simple-admin-core/internal/validation"
	"github.com/suyuan32/simple-admin-core/web-api/internal/config"
	"github.com/suyuan32/simple-admin-core/web-api/internal/handler"
	"github.com/suyuan32/simple-admin-core/web-api/internal/svc"

	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/rest"
	"github.com/zeromicro/go-zero/rest/httpx"
	"github.com/zeromicro/go-zero/rest/router"
)

var configFile = flag.String("f", "etc/core.yaml", "the config file")

//go:embed swagger/swagger.json
var swaggerJSON []byte

// Module 是 web-api 服務的 fx 模組：設定、依賴、伺服器啟停都在這裡宣告。
var Module = fx.Module("web-api",
	fx.Provide(loadConfig, fxrpc.LoadAuthToken, newServiceContext, newServer),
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
	logx.Must(fxapp.ValidateAccessSecret(c.Auth.AccessSecret))

	// 請求內含 token 等敏感欄位，不記錄 core rpc 方法的請求內容
	fxrpc.SuppressClientLogging()

	return c
}

func newServiceContext(c config.Config, token fxrpc.AuthToken) *svc.ServiceContext {
	return svc.NewServiceContext(c, string(token))
}

func newServer(ctx *svc.ServiceContext) *rest.Server {
	httpx.SetErrorHandlerCtx(errorresponse.NewErrorHandler(ctx.Trans))

	return rest.MustNewServer(ctx.Config.RestConf,
		// WithRouter 必須在 WithCors 之前，CORS 才會包住替換後的 router
		rest.WithRouter(errorresponse.NewRouter(router.NewRouter(), ctx.Trans)),
		rest.WithCors(ctx.Config.CROSConf.Address),
		rest.WithUnauthorizedCallback(errorresponse.NewUnauthorizedCallback(ctx.Trans)))
}

func registerHandlersAndRun(lc fx.Lifecycle, c config.Config, server *rest.Server, ctx *svc.ServiceContext) {
	logx.Must(validation.SetupMessages())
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
		Handler: swaggerui.PageHandler("web-api", "/swagger/doc.json"),
	})
}
