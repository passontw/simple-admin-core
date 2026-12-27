package main

import (
	"context"
	"crypto/tls"
	"crypto/x509"
	"flag"
	"fmt"
	"os"

	"go.uber.org/fx"

	"github.com/suyuan32/simple-admin-core/internal/fxapp"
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
	"google.golang.org/grpc/credentials"
	"google.golang.org/grpc/reflection"
)

var configFile = flag.String("f", "etc/core.yaml", "the config file")

// rpcAuthToken 獨立型別，避免 fx 依賴注入時與其他字串參數混淆。
type rpcAuthToken string

func main() {
	flag.Parse()

	fx.New(
		fx.NopLogger,
		fx.Provide(loadConfig, loadRPCAuthToken, svc.NewServiceContext, newServer),
		fx.Invoke(run),
	).Run()
}

func loadConfig() config.Config {
	var c config.Config
	conf.MustLoad(*configFile, &c, conf.UseEnv())

	// 請求內含密碼等敏感欄位，stat interceptor 不記錄任何方法的請求內容
	c.Middlewares.StatConf.IgnoreContentMethods = append(c.Middlewares.StatConf.IgnoreContentMethods,
		rpcmethod.FullNames(&core.Core_ServiceDesc)...)

	return c
}

func loadRPCAuthToken() rpcAuthToken {
	token, err := rpcauth.TokenFromEnv()
	logx.Must(err)
	return rpcAuthToken(token)
}

func newServer(c config.Config, token rpcAuthToken, ctx *svc.ServiceContext) *zrpc.RpcServer {
	s := zrpc.MustNewServer(c.RpcServerConf, func(grpcServer *grpc.Server) {
		core.RegisterCoreServer(grpcServer, server.NewCoreServer(ctx))

		if c.Mode == service.DevMode || c.Mode == service.TestMode {
			reflection.Register(grpcServer)
		}
	})
	// 所有 unary 與 stream 方法（含 health 與 reflection）都必須帶正確權杖
	s.AddUnaryInterceptors(rpcauth.UnaryServerInterceptor(string(token)))
	s.AddStreamInterceptors(rpcauth.StreamServerInterceptor(string(token)))

	// 若設定了 TLS 憑證則啟用 mTLS（需 CertFile、KeyFile、CACertFile 三個欄位都設定）
	if c.TLS.CertFile != "" && c.TLS.KeyFile != "" && c.TLS.CACertFile != "" {
		tlsCreds, err := buildServerTLSCredentials(c.TLS)
		logx.Must(err)
		s.AddOptions(grpc.Creds(tlsCreds))
	}

	return s
}

func run(lc fx.Lifecycle, c config.Config, s *zrpc.RpcServer) {
	fxapp.Hook(lc, s.Start, func(context.Context) error {
		s.Stop()
		return nil
	})

	fmt.Printf("Starting rpc server at %s...\n", c.ListenOn)
}

func buildServerTLSCredentials(conf config.TLSConf) (credentials.TransportCredentials, error) {
	cert, err := tls.LoadX509KeyPair(conf.CertFile, conf.KeyFile)
	if err != nil {
		return nil, fmt.Errorf("rpc tls: load server cert/key: %w", err)
	}
	caPEM, err := os.ReadFile(conf.CACertFile)
	if err != nil {
		return nil, fmt.Errorf("rpc tls: read CA cert: %w", err)
	}
	caPool := x509.NewCertPool()
	if !caPool.AppendCertsFromPEM(caPEM) {
		return nil, fmt.Errorf("rpc tls: failed to parse CA cert")
	}
	return credentials.NewTLS(&tls.Config{
		Certificates: []tls.Certificate{cert},
		ClientCAs:    caPool,
		ClientAuth:   tls.RequireAndVerifyClientCert,
		MinVersion:   tls.VersionTLS13,
	}), nil
}
