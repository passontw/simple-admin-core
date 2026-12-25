package main

import (
	"errors"
	"fmt"
	"strconv"
	"strings"

	"github.com/suyuan32/simple-admin-common/config"
)

type surface string

const (
	surfaceWeb surface = "web"
	surfaceApp surface = "app"
)

type surfaceSet map[surface]bool

// parseSurfaces 解析 --surface 旗標（逗號分隔），至少要有一個，且只接受 web、app。
func parseSurfaces(raw string) (surfaceSet, error) {
	set := surfaceSet{}
	for _, part := range strings.Split(raw, ",") {
		name := surface(strings.TrimSpace(part))
		if name == "" {
			continue
		}
		if name != surfaceWeb && name != surfaceApp {
			return nil, fmt.Errorf("不支援的 surface %q，只接受 web、app", name)
		}
		set[name] = true
	}
	if len(set) == 0 {
		return nil, errors.New("--surface 至少要指定一個（web、app，以逗號分隔）")
	}
	return set, nil
}

type seedConfig struct {
	Database           config.DatabaseConf
	AdminPassword      string
	MemberDemoPassword string
}

// loadSeedConfig 從環境變數讀取設定，缺少必要變數時一次回報全部。
func loadSeedConfig(getenv func(string) string, surfaces surfaceSet) (seedConfig, error) {
	var missing []string
	require := func(name string) string {
		value := getenv(name)
		if value == "" {
			missing = append(missing, name)
		}
		return value
	}

	cfg := seedConfig{}
	host := require("DB_HOST")
	portText := require("DB_PORT")
	name := require("DB_NAME")
	user := require("DB_USER")
	password := require("DB_PASSWORD")
	sslMode := getenv("DB_SSLMODE")
	if sslMode == "" {
		sslMode = "disable"
	}
	if surfaces[surfaceWeb] {
		cfg.AdminPassword = require("ADMIN_PASSWORD")
	}
	if surfaces[surfaceApp] {
		cfg.MemberDemoPassword = require("MEMBER_DEMO_PASSWORD")
	}
	if len(missing) > 0 {
		return seedConfig{}, fmt.Errorf("缺少必要的環境變數：%s", strings.Join(missing, ", "))
	}

	port, err := strconv.Atoi(portText)
	if err != nil || port <= 0 || port > 65535 {
		return seedConfig{}, fmt.Errorf("DB_PORT 不是有效的埠號：%q", portText)
	}

	cfg.Database = config.DatabaseConf{
		Type:     "postgres",
		Host:     host,
		Port:     port,
		DBName:   name,
		Username: user,
		Password: password,
		SSLMode:  sslMode,
	}
	return cfg, nil
}
