// seed 依 surface（web、app）寫入初始資料，可重複執行。
// schema 由 Atlas migration 建立，執行前須先套用 migration。
package main

import (
	"context"
	"flag"
	"fmt"
	"log"
	"os"

	entsql "entgo.io/ent/dialect/sql"
	"github.com/suyuan32/simple-admin-common/plugins/casbin"

	"github.com/suyuan32/simple-admin-core/rpc/ent"
	_ "github.com/suyuan32/simple-admin-core/rpc/ent/runtime"
)

func main() {
	logger := log.New(os.Stderr, "[seed] ", 0)
	if err := execute(os.Args[1:], os.Getenv, logger); err != nil {
		logger.Println(err)
		os.Exit(1)
	}
}

func execute(args []string, getenv func(string) string, logger *log.Logger) error {
	flags := flag.NewFlagSet("seed", flag.ContinueOnError)
	surfaceFlag := flags.String("surface", "", "要寫入的前端類型，逗號分隔：web、app")
	if err := flags.Parse(args); err != nil {
		return err
	}

	surfaces, err := parseSurfaces(*surfaceFlag)
	if err != nil {
		return err
	}
	cfg, err := loadSeedConfig(getenv, surfaces)
	if err != nil {
		return err
	}

	sqlDB, err := cfg.Database.NewDB()
	if err != nil {
		return fmt.Errorf("連線資料庫失敗：%w", err)
	}
	db := ent.NewClient(ent.Driver(entsql.OpenDB(cfg.Database.Type, sqlDB)))
	defer db.Close()

	enforcer, err := casbin.CasbinConf{}.NewCasbin(cfg.Database.Type, cfg.Database.GetDSN())
	if err != nil {
		return fmt.Errorf("初始化 Casbin 失敗：%w", err)
	}

	s := &seeder{db: db, enforcer: enforcer, cfg: cfg, logger: logger}
	return s.run(context.Background(), surfaces)
}
