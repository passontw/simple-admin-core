package config

import (
	"github.com/suyuan32/simple-admin-common/plugins/casbin"
	"github.com/zeromicro/go-zero/zrpc"

	"github.com/suyuan32/simple-admin-common/config"
)

// TLSConf 為 RPC server 的 mTLS 設定；所有欄位選填，都設定才啟用 TLS。
type TLSConf struct {
	CertFile   string `json:",optional"` // server 憑證
	KeyFile    string `json:",optional"` // server 私鑰
	CACertFile string `json:",optional"` // CA 憑證，用於驗證 client 憑證
}

type Config struct {
	zrpc.RpcServerConf
	DatabaseConf config.DatabaseConf
	CasbinConf   casbin.CasbinConf
	RedisConf    config.RedisConf
	TLS          TLSConf `json:",optional"`
}
