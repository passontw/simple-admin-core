package svc

import (
	"crypto/tls"
	"crypto/x509"
	"fmt"
	"os"

	"github.com/redis/go-redis/v9"
	"github.com/suyuan32/simple-admin-common/i18n"
	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/rest"
	"github.com/zeromicro/go-zero/zrpc"
	"google.golang.org/grpc/credentials"

	"github.com/suyuan32/simple-admin-core/app-api/internal/blacklist"
	"github.com/suyuan32/simple-admin-core/app-api/internal/config"
	i18n2 "github.com/suyuan32/simple-admin-core/app-api/internal/i18n"
	"github.com/suyuan32/simple-admin-core/app-api/internal/middleware"
	"github.com/suyuan32/simple-admin-core/rpc/coreclient"
	"github.com/suyuan32/simple-admin-core/rpc/rpcauth"
)

type ServiceContext struct {
	Config     config.Config
	TokenGuard rest.Middleware
	CoreRpc    coreclient.Core
	Redis      redis.UniversalClient
	Blacklist  blacklist.Store
	Trans      *i18n.Translator
}

// NewServiceContext 建立服務依賴。rpcAuthToken 只會附加在呼叫 CoreRpc 的請求上。
func NewServiceContext(c config.Config, rpcAuthToken string) *ServiceContext {
	rds := c.RedisConf.MustNewUniversalRedis()
	store := blacklist.NewRedisStore(rds)

	coreRpcOpts := []zrpc.ClientOption{
		zrpc.WithUnaryClientInterceptor(rpcauth.UnaryClientInterceptor(rpcAuthToken)),
	}
	if c.CoreRpcTLS.CertFile != "" && c.CoreRpcTLS.KeyFile != "" && c.CoreRpcTLS.CACertFile != "" {
		tlsCreds, err := buildClientTLSCredentials(c.CoreRpcTLS)
		logx.Must(err)
		coreRpcOpts = append(coreRpcOpts, zrpc.WithTransportCredentials(tlsCreds))
	}
	coreRpcClient := zrpc.NewClientIfEnable(c.CoreRpc, coreRpcOpts...)

	return &ServiceContext{
		Config:     c,
		CoreRpc:    coreclient.NewCore(coreRpcClient),
		Redis:      rds,
		Blacklist:  store,
		Trans:      i18n.NewTranslator(c.I18nConf, i18n2.LocaleFS),
		TokenGuard: middleware.NewTokenGuardMiddleware(store).Handle,
	}
}

func buildClientTLSCredentials(conf config.CoreRpcTLSConf) (credentials.TransportCredentials, error) {
	cert, err := tls.LoadX509KeyPair(conf.CertFile, conf.KeyFile)
	if err != nil {
		return nil, fmt.Errorf("rpc tls client: load cert/key: %w", err)
	}
	caPEM, err := os.ReadFile(conf.CACertFile)
	if err != nil {
		return nil, fmt.Errorf("rpc tls client: read CA cert: %w", err)
	}
	caPool := x509.NewCertPool()
	if !caPool.AppendCertsFromPEM(caPEM) {
		return nil, fmt.Errorf("rpc tls client: failed to parse CA cert")
	}
	return credentials.NewTLS(&tls.Config{
		Certificates: []tls.Certificate{cert},
		RootCAs:      caPool,
		ServerName:   conf.ServerName,
		MinVersion:   tls.VersionTLS13,
	}), nil
}
