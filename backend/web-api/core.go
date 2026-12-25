package main

import (
	"flag"
	"fmt"

	"github.com/suyuan32/simple-admin-core/api/internal/config"
	"github.com/suyuan32/simple-admin-core/api/internal/handler"
	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/api/internal/utils/errorresponse"
	"github.com/suyuan32/simple-admin-core/api/internal/utils/logsanitizer"
	"github.com/suyuan32/simple-admin-core/api/internal/utils/validation"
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

func main() {
	flag.Parse()

	var c config.Config
	conf.MustLoad(*configFile, &c, conf.UseEnv())

	setUpLogging(c)

	logx.Must(config.ValidateAccessSecret(c.Auth.AccessSecret))
	rpcAuthToken, err := rpcauth.TokenFromEnv()
	logx.Must(err)

	ctx := svc.NewServiceContext(c, rpcAuthToken)
	httpx.SetErrorHandlerCtx(errorresponse.NewErrorHandler(ctx.Trans))

	logx.Must(validation.SetupMessages())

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

// setUpLogging 在 rest.MustNewServer 之前初始化日誌，讓請求 dump 與 RPC 請求內容不會寫入日誌。
func setUpLogging(c config.Config) {
	logConf := c.Log
	// 與 service.ServiceConf.SetUp 相同的預設值
	if len(logConf.ServiceName) == 0 {
		logConf.ServiceName = c.Name
	}
	logsanitizer.MustSetUp(logConf)

	for _, method := range rpcmethod.FullNames(&core.Core_ServiceDesc) {
		zrpc.DontLogClientContentForMethod(method)
	}
}
