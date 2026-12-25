package main

import (
	"flag"
	"fmt"

	"github.com/zeromicro/go-zero/core/conf"
	"github.com/zeromicro/go-zero/rest"
	"github.com/zeromicro/go-zero/rest/httpx"
	"github.com/zeromicro/go-zero/rest/router"

	"github.com/suyuan32/simple-admin-core/api/internal/config"
	"github.com/suyuan32/simple-admin-core/api/internal/handler"
	"github.com/suyuan32/simple-admin-core/api/internal/messages"
	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/internal/errorresponse"
	"github.com/suyuan32/simple-admin-core/internal/logsanitizer"
)

var configFile = flag.String("f", "etc/core.yaml", "the config file")

func main() {
	flag.Parse()

	var c config.Config
	conf.MustLoad(*configFile, &c, conf.UseEnv())

	setUpLogging(c)

	translator := messages.Translator{}
	httpx.SetErrorHandlerCtx(errorresponse.NewErrorHandler(translator))

	server := rest.MustNewServer(c.RestConf,
		rest.WithRouter(errorresponse.NewRouter(router.NewRouter(), translator)),
		rest.WithUnauthorizedCallback(errorresponse.NewUnauthorizedCallback(translator)))
	defer server.Stop()

	handler.RegisterHandlers(server, svc.NewServiceContext(c))

	fmt.Printf("Starting server at %s:%d...\n", c.Host, c.Port)
	server.Start()
}

// setUpLogging 在 rest.MustNewServer 之前初始化日誌，讓請求 dump 不會寫入日誌。
func setUpLogging(c config.Config) {
	logConf := c.Log
	// 與 service.ServiceConf.SetUp 相同的預設值
	if len(logConf.ServiceName) == 0 {
		logConf.ServiceName = c.Name
	}
	logsanitizer.MustSetUp(logConf)
}
