package main

import (
	"strings"
	"testing"
)

func envFrom(values map[string]string) func(string) string {
	return func(name string) string { return values[name] }
}

func validEnv() map[string]string {
	return map[string]string{
		"DB_HOST":              "127.0.0.1",
		"DB_PORT":              "5432",
		"DB_NAME":              "db",
		"DB_USER":              "user",
		"DB_PASSWORD":          "secret",
		"ADMIN_PASSWORD":       "admin-pass",
		"MEMBER_DEMO_PASSWORD": "member-pass",
	}
}

func TestParseSurfaces(t *testing.T) {
	cases := []struct {
		raw     string
		want    []surface
		wantErr bool
	}{
		{"web", []surface{surfaceWeb}, false},
		{"web,app", []surface{surfaceWeb, surfaceApp}, false},
		{" app , web ,web", []surface{surfaceWeb, surfaceApp}, false},
		{"", nil, true},
		{" , ", nil, true},
		{"web,mobile", nil, true},
	}
	for _, c := range cases {
		got, err := parseSurfaces(c.raw)
		if (err != nil) != c.wantErr {
			t.Fatalf("parseSurfaces(%q) err=%v, wantErr=%v", c.raw, err, c.wantErr)
		}
		if len(got) != len(c.want) {
			t.Fatalf("parseSurfaces(%q) = %v, want %v", c.raw, got, c.want)
		}
		for _, s := range c.want {
			if !got[s] {
				t.Fatalf("parseSurfaces(%q) 缺少 %s", c.raw, s)
			}
		}
	}
}

func TestLoadSeedConfig(t *testing.T) {
	web := surfaceSet{surfaceWeb: true}
	app := surfaceSet{surfaceApp: true}

	cfg, err := loadSeedConfig(envFrom(validEnv()), web)
	if err != nil {
		t.Fatal(err)
	}
	if cfg.Database.Port != 5432 || cfg.Database.SSLMode != "disable" || cfg.AdminPassword != "admin-pass" || cfg.MemberDemoPassword != "" {
		t.Fatalf("web 設定不符預期：%+v", cfg)
	}

	cfg, err = loadSeedConfig(envFrom(validEnv()), app)
	if err != nil || cfg.MemberDemoPassword != "member-pass" || cfg.AdminPassword != "" {
		t.Fatalf("app 設定不符預期：%+v, %v", cfg, err)
	}
}

func TestLoadSeedConfigMissing(t *testing.T) {
	env := validEnv()
	delete(env, "DB_HOST")
	delete(env, "ADMIN_PASSWORD")
	_, err := loadSeedConfig(envFrom(env), surfaceSet{surfaceWeb: true})
	if err == nil || !strings.Contains(err.Error(), "DB_HOST") || !strings.Contains(err.Error(), "ADMIN_PASSWORD") {
		t.Fatalf("應列出缺少的變數，實際：%v", err)
	}

	env = validEnv()
	delete(env, "MEMBER_DEMO_PASSWORD")
	if _, err = loadSeedConfig(envFrom(env), surfaceSet{surfaceWeb: true}); err != nil {
		t.Fatalf("只選 web 時不需要 MEMBER_DEMO_PASSWORD：%v", err)
	}
	if _, err = loadSeedConfig(envFrom(env), surfaceSet{surfaceApp: true}); err == nil {
		t.Fatal("選 app 時缺少 MEMBER_DEMO_PASSWORD 應報錯")
	}
}

func TestLoadSeedConfigInvalidPort(t *testing.T) {
	env := validEnv()
	env["DB_PORT"] = "abc"
	if _, err := loadSeedConfig(envFrom(env), surfaceSet{surfaceWeb: true}); err == nil {
		t.Fatal("DB_PORT 非數字應報錯")
	}
}

func TestWebAPIsAreUnique(t *testing.T) {
	seen := map[string]bool{}
	for _, api := range webAPIs {
		key := api.Method + " " + api.Path
		if seen[key] {
			t.Fatalf("重複的 API：%s", key)
		}
		seen[key] = true
		if api.Description == "" || api.Group == "" {
			t.Fatalf("API %s 缺少描述或分組", key)
		}
	}
}

func TestCasbinPolicies(t *testing.T) {
	admin := map[string]bool{}
	staff := map[string]bool{}
	for _, policy := range casbinPolicies() {
		key := policy[1] + " " + policy[2]
		switch policy[0] {
		case roleAdminCode:
			admin[key] = true
		case roleStaffCode:
			staff[key] = true
		default:
			t.Fatalf("非預期的角色代碼：%s", policy[0])
		}
	}

	if len(admin) != len(webAPIs) {
		t.Fatalf("超級管理員應擁有全部 %d 個 API，實際 %d", len(webAPIs), len(admin))
	}

	wantStaff := []string{
		"/user/info GET", "/user/perm GET", "/user/profile GET", "/user/profile POST",
		"/user/logout GET", "/user/refresh_token GET", "/user/access_token GET", "/user/change_password POST",
	}
	if len(staff) != len(wantStaff) {
		t.Fatalf("員工應擁有 %d 個 API，實際 %d：%v", len(wantStaff), len(staff), staff)
	}
	for _, want := range wantStaff {
		parts := strings.Fields(want)
		if !staff[parts[0]+" "+parts[1]] {
			t.Fatalf("員工缺少 %s", want)
		}
	}
	if staff["/user/create POST"] {
		t.Fatal("員工不應擁有 /user/create")
	}
}
