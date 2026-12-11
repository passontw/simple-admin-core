package main

import (
	"flag"
	"fmt"

	"github.com/suyuan32/simple-admin-core/rpc/internal/config"
	"github.com/suyuan32/simple-admin-core/rpc/internal/server"
	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/rpcauth"
	"github.com/suyuan32/simple-admin-core/rpc/rpcmethod"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"

	"github.com/zeromicro/go-zero/core/conf"
	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/core/service"
	"github.com/zeromicro/go-zero/zrpc"
	"google.golang.org/grpc"
	"google.golang.org/grpc/reflection"
)

var configFile = flag.String("f", "etc/core.yaml", "the config file")

func main() {
	flag.Parse()

	var c config.Config
	conf.MustLoad(*configFile, &c, conf.UseEnv())

	rpcAuthToken, err := rpcauth.TokenFromEnv()
	logx.Must(err)

	// 請求內含密碼等敏感欄位，stat interceptor 不記錄任何方法的請求內容
	c.Middlewares.StatConf.IgnoreContentMethods = append(c.Middlewares.StatConf.IgnoreContentMethods,
		rpcmethod.FullNames(&core.Core_ServiceDesc)...)

	ctx := svc.NewServiceContext(c)

	s := zrpc.MustNewServer(c.RpcServerConf, func(grpcServer *grpc.Server) {
		core.RegisterCoreServer(grpcServer, server.NewCoreServer(ctx))

		if c.Mode == service.DevMode || c.Mode == service.TestMode {
			reflection.Register(grpcServer)
		}
	})
	// 所有 unary 與 stream 方法（含 health 與 reflection）都必須帶正確權杖
	s.AddUnaryInterceptors(rpcauth.UnaryServerInterceptor(rpcAuthToken))
	s.AddStreamInterceptors(rpcauth.StreamServerInterceptor(rpcAuthToken))
	defer s.Stop()

	fmt.Printf("Starting rpc server at %s...\n", c.ListenOn)
	s.Start()
}
