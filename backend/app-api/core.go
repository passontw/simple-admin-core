package main

import (
	"context"
	"flag"
	"fmt"

	"go.uber.org/fx"

	"github.com/suyuan32/simple-admin-core/app-api/internal/config"
	"github.com/suyuan32/simple-admin-core/app-api/internal/handler"
	"github.com/suyuan32/simple-admin-core/app-api/internal/svc"
	"github.com/suyuan32/simple-admin-core/internal/errorresponse"
	"github.com/suyuan32/simple-admin-core/internal/fxapp"
	"github.com/suyuan32/simple-admin-core/internal/validation"
	"github.com/suyuan32/simple-admin-core/rpc/rpcauth"
	"github.com/suyuan32/simple-admin-core/rpc/rpcmethod"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"

	"github.com/zeromicro/go-zero/core/conf"
	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/rest"
	"github.com/zeromicro/go-zero/rest/httpx"
	"github.com/zeromicro/go-zero/rest/router"
	"github.com/zeromicro/go-zero/zrpc"
)

var configFile = flag.String("f", "etc/core.yaml", "the config file")

// rpcAuthToken 獨立型別，避免 fx 依賴注入時與其他字串參數混淆。
type rpcAuthToken string

func main() {
	flag.Parse()

	fx.New(
		fx.NopLogger,
		fx.Provide(loadConfig, loadRPCAuthToken, newServiceContext, newServer),
		fx.Invoke(registerHandlersAndRun),
	).Run()
}

func loadConfig() config.Config {
	var c config.Config
	conf.MustLoad(*configFile, &c, conf.UseEnv())

	fxapp.SetUpLogging(c.Name, c.Log)
	logx.Must(config.ValidateAccessSecret(c.Auth.AccessSecret))

	// 請求內含 token 等敏感欄位，不記錄 core rpc 方法的請求內容
	for _, method := range rpcmethod.FullNames(&core.Core_ServiceDesc) {
		zrpc.DontLogClientContentForMethod(method)
	}

	return c
}

func loadRPCAuthToken() rpcAuthToken {
	token, err := rpcauth.TokenFromEnv()
	logx.Must(err)
	return rpcAuthToken(token)
}

func newServiceContext(c config.Config, token rpcAuthToken) *svc.ServiceContext {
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

	fxapp.Hook(lc, server.Start, func(context.Context) error {
		server.Stop()
		return nil
	})

	fmt.Printf("Starting server at %s:%d...\n", c.Host, c.Port)
}
