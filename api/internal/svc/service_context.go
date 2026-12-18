package svc

import (
	"crypto/tls"
	"crypto/x509"
	"fmt"
	"os"

	"github.com/mojocn/base64Captcha"
	"github.com/redis/go-redis/v9"
	"github.com/suyuan32/simple-admin-common/i18n"
	"github.com/suyuan32/simple-admin-common/utils/captcha"
	"github.com/suyuan32/simple-admin-job/jobclient"
	"github.com/suyuan32/simple-admin-message-center/mcmsclient"

	"github.com/suyuan32/simple-admin-core/api/internal/config"
	i18n2 "github.com/suyuan32/simple-admin-core/api/internal/i18n"
	"github.com/suyuan32/simple-admin-core/api/internal/middleware"
	"github.com/suyuan32/simple-admin-core/rpc/coreclient"
	"github.com/suyuan32/simple-admin-core/rpc/rpcauth"

	"github.com/casbin/casbin/v3"
	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/rest"
	"github.com/zeromicro/go-zero/zrpc"
	"google.golang.org/grpc/credentials"
)

type ServiceContext struct {
	Config    config.Config
	Authority rest.Middleware
	CoreRpc   coreclient.Core
	JobRpc    jobclient.Job
	McmsRpc   mcmsclient.Mcms
	Redis     redis.UniversalClient
	Casbin    *casbin.Enforcer
	Trans     *i18n.Translator
	Captcha   *base64Captcha.Captcha
}

// NewServiceContext 建立服務依賴。rpcAuthToken 只會附加在呼叫 CoreRpc 的請求上。
func NewServiceContext(c config.Config, rpcAuthToken string) *ServiceContext {
	rds := c.RedisConf.MustNewUniversalRedis()

	cbn := c.CasbinConf.MustNewCasbinWithOriginalRedisWatcher(c.DatabaseConf.Type, c.DatabaseConf.GetDSN(),
		c.RedisConf)

	trans := i18n.NewTranslator(c.I18nConf, i18n2.LocaleFS)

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
		Config:    c,
		CoreRpc:   coreclient.NewCore(coreRpcClient),
		JobRpc:    jobclient.NewJob(zrpc.NewClientIfEnable(c.JobRpc)),
		McmsRpc:   mcmsclient.NewMcms(zrpc.NewClientIfEnable(c.McmsRpc)),
		Captcha:   captcha.MustNewOriginalRedisCaptcha(c.Captcha, rds),
		Redis:     rds,
		Casbin:    cbn,
		Trans:     trans,
		Authority: middleware.NewAuthorityMiddleware(cbn, rds).Handle,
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
