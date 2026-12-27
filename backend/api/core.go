package main

import (
	"context"
	"flag"
	"fmt"

	"go.uber.org/fx"

	"github.com/zeromicro/go-zero/core/conf"
	"github.com/zeromicro/go-zero/rest"
	"github.com/zeromicro/go-zero/rest/httpx"
	"github.com/zeromicro/go-zero/rest/router"

	"github.com/suyuan32/simple-admin-core/api/internal/config"
	"github.com/suyuan32/simple-admin-core/api/internal/handler"
	"github.com/suyuan32/simple-admin-core/api/internal/messages"
	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/internal/errorresponse"
	"github.com/suyuan32/simple-admin-core/internal/fxapp"
)

var configFile = flag.String("f", "etc/core.yaml", "the config file")

func main() {
	flag.Parse()

	fx.New(
		fx.NopLogger,
		fx.Provide(loadConfig, svc.NewServiceContext, newServer),
		fx.Invoke(registerHandlersAndRun),
	).Run()
}

func loadConfig() config.Config {
	var c config.Config
	conf.MustLoad(*configFile, &c, conf.UseEnv())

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

	fxapp.Hook(lc, server.Start, func(context.Context) error {
		server.Stop()
		return nil
	})

	fmt.Printf("Starting server at %s:%d...\n", c.Host, c.Port)
}
