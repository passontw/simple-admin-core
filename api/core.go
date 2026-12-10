package main

import (
	"flag"
	"fmt"

	"github.com/suyuan32/simple-admin-core/api/internal/config"
	"github.com/suyuan32/simple-admin-core/api/internal/handler"
	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/api/internal/utils/errorresponse"
	"github.com/suyuan32/simple-admin-core/api/internal/utils/validation"

	"github.com/zeromicro/go-zero/core/conf"
	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/rest"
	"github.com/zeromicro/go-zero/rest/httpx"
	"github.com/zeromicro/go-zero/rest/router"
)

var configFile = flag.String("f", "etc/core.yaml", "the config file")

func main() {
	flag.Parse()

	var c config.Config
	conf.MustLoad(*configFile, &c, conf.UseEnv())

	ctx := svc.NewServiceContext(c)
	httpx.SetErrorHandlerCtx(errorresponse.NewErrorHandler(ctx.Trans))

	logx.Must(validation.UseTraditionalChinese())

	server := rest.MustNewServer(c.RestConf,
		// WithRouter 必須在 WithCors 之前，CORS 才會包住替換後的 router
		rest.WithRouter(errorresponse.NewRouter(router.NewRouter(), ctx.Trans)),
		rest.WithCors(c.CROSConf.Address),
		rest.WithUnauthorizedCallback(errorresponse.NewUnauthorizedCallback(ctx.Trans)))
	defer server.Stop()

	handler.RegisterHandlers(server, ctx)

	fmt.Printf("Starting server at %s:%d...\n", c.Host, c.Port)
	server.Start()
}
