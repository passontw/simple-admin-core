package config

import (
	"github.com/suyuan32/simple-admin-common/config"
	"github.com/suyuan32/simple-admin-common/i18n"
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
	Auth       rest.AuthConf
	RedisConf  config.RedisConf
	CoreRpc    zrpc.RpcClientConf
	CoreRpcTLS CoreRpcTLSConf `json:",optional"`
	I18nConf   i18n.Conf
	CROSConf   config.CROSConf
}
