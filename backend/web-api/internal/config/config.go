package config

import (
	"github.com/suyuan32/simple-admin-common/config"
	"github.com/suyuan32/simple-admin-common/i18n"
	"github.com/suyuan32/simple-admin-common/plugins/casbin"
	"github.com/suyuan32/simple-admin-common/utils/captcha"
	"github.com/zeromicro/go-zero/rest"
	"github.com/zeromicro/go-zero/zrpc"
)

// CoreRpcTLSConf 為連線 CoreRpc 的 mTLS client 設定；所有欄位選填，都設定才啟用 TLS。
type CoreRpcTLSConf struct {
	CertFile   string `json:",optional"` // client 憑證
	KeyFile    string `json:",optional"` // client 私鑰
	CACertFile string `json:",optional"` // CA 憑證，用於驗證 server 憑證
	ServerName string `json:",optional"` // TLS SNI，預設取 CoreRpc.Target 的 host 部分
}

type Config struct {
	rest.RestConf
	Auth         rest.AuthConf
	RedisConf    config.RedisConf
	CoreRpc      zrpc.RpcClientConf
	CoreRpcTLS   CoreRpcTLSConf `json:",optional"`
	Captcha      captcha.Conf
	DatabaseConf config.DatabaseConf
	CasbinConf   casbin.CasbinConf
	I18nConf     i18n.Conf
	ProjectConf  ProjectConf
	CROSConf     config.CROSConf
}

type ProjectConf struct {
	LoginVerify        string `json:",default=captcha,options=[disable,captcha,all]"`
	RefreshTokenPeriod int    `json:",optional,default=24"` // refresh token valid period, unit: hour | 刷新 token 的有效期，单位：小时
	AccessTokenPeriod  int    `json:",optional,default=1"`  // access token valid period, unit: hour | 短期 token 的有效期，单位：小时
}
