package publicuser

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/casbin/casbin/v3"
	"github.com/casbin/casbin/v3/model"
	"github.com/mojocn/base64Captcha"
	"github.com/redis/go-redis/v9"
	commonconfig "github.com/suyuan32/simple-admin-common/config"
	"github.com/suyuan32/simple-admin-common/i18n"
	"github.com/zeromicro/go-zero/core/conf"
	"github.com/zeromicro/go-zero/core/errorx"
	"google.golang.org/grpc"

	"github.com/suyuan32/simple-admin-core/api/internal/config"
	i18n2 "github.com/suyuan32/simple-admin-core/api/internal/i18n"
	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/api/internal/types"
	"github.com/suyuan32/simple-admin-core/rpc/coreclient"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"
)

const (
	testCasbinModel = `
[request_definition]
r = sub, obj, act
[policy_definition]
p = sub, obj, act
[role_definition]
g = _, _
[policy_effect]
e = some(where (p.eft == allow))
[matchers]
m = r.sub == p.sub && keyMatch2(r.obj,p.obj) && r.act == p.act
`
	// 請求定義多一個欄位，使 Enforce(sub, obj, act) 必定回傳錯誤
	brokenCasbinModel = `
[request_definition]
r = sub, obj, act, extra
[policy_definition]
p = sub, obj, act
[policy_effect]
e = some(where (p.eft == allow))
[matchers]
m = r.sub == p.sub && r.obj == p.obj && r.act == p.act
`
	testCaptchaAnswer = "12345"
	testCaptchaId     = "abcdefghijklmnopqrst"
)

// fakeCoreRpc 只實作註冊流程用到的 GetRoleById 與 CreateUser，其餘方法未實作。
type fakeCoreRpc struct {
	coreclient.Core
	role            *core.RoleInfo
	roleErr         error
	requestedRoleId uint64
	createdUsers    []*core.UserInfo
}

func (f *fakeCoreRpc) GetRoleById(_ context.Context, in *core.IDReq, _ ...grpc.CallOption) (*core.RoleInfo, error) {
	f.requestedRoleId = in.Id
	return f.role, f.roleErr
}

func (f *fakeCoreRpc) CreateUser(_ context.Context, in *core.UserInfo, _ ...grpc.CallOption) (*core.BaseUUIDResp, error) {
	f.createdUsers = append(f.createdUsers, in)
	return &core.BaseUUIDResp{}, nil
}

// fakeRedisHook 攔截所有 Redis 指令，不建立任何網路連線。
type fakeRedisHook struct {
	values map[string]string
}

func (h *fakeRedisHook) DialHook(next redis.DialHook) redis.DialHook { return next }

func (h *fakeRedisHook) ProcessPipelineHook(next redis.ProcessPipelineHook) redis.ProcessPipelineHook {
	return next
}

func (h *fakeRedisHook) ProcessHook(_ redis.ProcessHook) redis.ProcessHook {
	return func(_ context.Context, cmd redis.Cmder) error {
		switch c := cmd.(type) {
		case *redis.StringCmd:
			key, _ := c.Args()[1].(string)
			value, ok := h.values[key]
			if !ok {
				c.SetErr(redis.Nil)
				return redis.Nil
			}
			c.SetVal(value)
		case *redis.IntCmd:
			c.SetVal(1)
		}
		return nil
	}
}

func newFakeRedis(values map[string]string) redis.UniversalClient {
	client := redis.NewClient(&redis.Options{Addr: "127.0.0.1:0"})
	client.AddHook(&fakeRedisHook{values: values})
	return client
}

func newTestEnforcer(t *testing.T, modelText string, policies ...[]string) *casbin.Enforcer {
	t.Helper()
	m, err := model.NewModelFromString(modelText)
	if err != nil {
		t.Fatalf("failed to build casbin model: %v", err)
	}
	enforcer, err := casbin.NewEnforcer(m)
	if err != nil {
		t.Fatalf("failed to build casbin enforcer: %v", err)
	}
	for _, p := range policies {
		if _, err := enforcer.AddPolicy(p[0], p[1], p[2]); err != nil {
			t.Fatalf("failed to add casbin policy: %v", err)
		}
	}
	return enforcer
}

func stuffRole() *core.RoleInfo {
	return roleWith(1, "role.stuff", "002")
}

func roleWith(status uint32, name, code string) *core.RoleInfo {
	id := uint64(2)
	return &core.RoleInfo{Id: &id, Status: &status, Name: &name, Code: &code}
}

type testEnv struct {
	svcCtx  *svc.ServiceContext
	coreRpc *fakeCoreRpc
}

func newTestEnv(t *testing.T, registerVerify string, role *core.RoleInfo, enforcer *casbin.Enforcer) *testEnv {
	t.Helper()
	coreRpc := &fakeCoreRpc{role: role}

	captchaStore := base64Captcha.NewMemoryStore(10, time.Minute)
	if err := captchaStore.Set(commonconfig.RedisCaptchaPrefix+testCaptchaId, testCaptchaAnswer); err != nil {
		t.Fatalf("failed to set captcha: %v", err)
	}

	var c config.Config
	c.ProjectConf.RegisterVerify = registerVerify
	c.ProjectConf.DefaultRoleId = 2
	c.ProjectConf.DefaultDepartmentId = 1
	c.ProjectConf.DefaultPositionId = 1

	return &testEnv{
		coreRpc: coreRpc,
		svcCtx: &svc.ServiceContext{
			Config:  c,
			CoreRpc: coreRpc,
			Casbin:  enforcer,
			Captcha: base64Captcha.NewCaptcha(nil, captchaStore),
			Redis: newFakeRedis(map[string]string{
				commonconfig.RedisCaptchaPrefix + "user@example.com": testCaptchaAnswer,
				commonconfig.RedisCaptchaPrefix + "13800000000":      testCaptchaAnswer,
			}),
			Trans: i18n.NewTranslator(i18n.Conf{}, i18n2.LocaleFS),
		},
	}
}

func assertRegisterForbidden(t *testing.T, err error) {
	t.Helper()
	var codeErr *errorx.CodeError
	if !errors.As(err, &codeErr) {
		t.Fatalf("expected *errorx.CodeError, got %v", err)
	}
	if codeErr.Msg != "login.registerTypeForbidden" {
		t.Fatalf("expected login.registerTypeForbidden, got %q", codeErr.Msg)
	}
}

func TestProjectConfDefaultsDisableRegisterAndUseStuffRole(t *testing.T) {
	var projectConf config.ProjectConf
	if err := conf.FillDefault(&projectConf); err != nil {
		t.Fatalf("failed to fill defaults: %v", err)
	}
	if projectConf.RegisterVerify != "disable" {
		t.Fatalf("expected default RegisterVerify disable, got %q", projectConf.RegisterVerify)
	}
	if projectConf.DefaultRoleId != 2 {
		t.Fatalf("expected default DefaultRoleId 2, got %d", projectConf.DefaultRoleId)
	}
}

func TestEnsureRegisterDefaultRoleIsSafeRejects(t *testing.T) {
	tests := []struct {
		name     string
		role     *core.RoleInfo
		roleErr  error
		enforcer *casbin.Enforcer
		nilCbn   bool
	}{
		{name: "rpc error", roleErr: errors.New("rpc unavailable")},
		{name: "role not found", role: nil},
		{name: "role disabled", role: roleWith(2, "role.stuff", "002")},
		{name: "empty code", role: roleWith(1, "role.stuff", "")},
		{name: "super admin code", role: roleWith(1, "role.custom", "001")},
		{name: "super admin name", role: roleWith(1, "role.admin", "003")},
		{name: "casbin enforcer missing", role: stuffRole(), nilCbn: true},
		{name: "casbin enforce error", role: stuffRole(), enforcer: newTestEnforcer(t, brokenCasbinModel)},
	}
	for _, path := range privilegeEscalationEndpoints {
		tests = append(tests, struct {
			name     string
			role     *core.RoleInfo
			roleErr  error
			enforcer *casbin.Enforcer
			nilCbn   bool
		}{
			name:     "casbin allows " + path,
			role:     stuffRole(),
			enforcer: newTestEnforcer(t, testCasbinModel, []string{"002", path, "POST"}),
		})
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			enforcer := tt.enforcer
			if enforcer == nil && !tt.nilCbn {
				enforcer = newTestEnforcer(t, testCasbinModel)
			}
			env := newTestEnv(t, "captcha", tt.role, enforcer)
			env.coreRpc.roleErr = tt.roleErr

			err := ensureRegisterDefaultRoleIsSafe(context.Background(), env.svcCtx)

			assertRegisterForbidden(t, err)
			if env.coreRpc.requestedRoleId != 2 {
				t.Fatalf("expected lookup of DefaultRoleId 2, got %d", env.coreRpc.requestedRoleId)
			}
		})
	}
}

func TestEnsureRegisterDefaultRoleIsSafeAllowsStuffRole(t *testing.T) {
	enforcer := newTestEnforcer(t, testCasbinModel, []string{"002", "/user/info", "GET"})
	env := newTestEnv(t, "captcha", stuffRole(), enforcer)

	if err := ensureRegisterDefaultRoleIsSafe(context.Background(), env.svcCtx); err != nil {
		t.Fatalf("expected stuff role to be allowed, got %v", err)
	}
}

// newRequestContext 模擬 HTTP 層注入的語系，供 Trans 使用
func newRequestContext() context.Context {
	return context.WithValue(context.Background(), "lang", "zh")
}

type registerCall func(env *testEnv) error

func registerCalls() map[string]registerCall {
	return map[string]registerCall{
		"register": func(env *testEnv) error {
			_, err := NewRegisterLogic(newRequestContext(), env.svcCtx).Register(&types.RegisterReq{
				Username: "tester", Password: "secret123", Email: "user@example.com",
				CaptchaId: testCaptchaId, Captcha: testCaptchaAnswer,
			})
			return err
		},
		"register_by_email": func(env *testEnv) error {
			_, err := NewRegisterByEmailLogic(newRequestContext(), env.svcCtx).RegisterByEmail(&types.RegisterByEmailReq{
				Username: "tester", Password: "secret123", Email: "user@example.com", Captcha: testCaptchaAnswer,
			})
			return err
		},
		"register_by_sms": func(env *testEnv) error {
			_, err := NewRegisterBySmsLogic(newRequestContext(), env.svcCtx).RegisterBySms(&types.RegisterBySmsReq{
				Username: "tester", Password: "secret123", PhoneNumber: "13800000000", Captcha: testCaptchaAnswer,
			})
			return err
		},
	}
}

var registerVerifyByCall = map[string]string{
	"register":          "captcha",
	"register_by_email": "email",
	"register_by_sms":   "sms",
}

func TestRegisterLogicsDoNotCreateUserWhenDefaultRoleIsUnsafe(t *testing.T) {
	for name, call := range registerCalls() {
		t.Run(name, func(t *testing.T) {
			env := newTestEnv(t, registerVerifyByCall[name], roleWith(1, "role.admin", "001"),
				newTestEnforcer(t, testCasbinModel))

			err := call(env)

			assertRegisterForbidden(t, err)
			if len(env.coreRpc.createdUsers) != 0 {
				t.Fatalf("expected CreateUser not to be called, got %d calls", len(env.coreRpc.createdUsers))
			}
		})
	}
}

func TestRegisterLogicsDoNotCreateUserWhenRoleCanEscalate(t *testing.T) {
	for name, call := range registerCalls() {
		t.Run(name, func(t *testing.T) {
			env := newTestEnv(t, registerVerifyByCall[name], stuffRole(),
				newTestEnforcer(t, testCasbinModel, []string{"002", "/user/create", "POST"}))

			err := call(env)

			assertRegisterForbidden(t, err)
			if len(env.coreRpc.createdUsers) != 0 {
				t.Fatalf("expected CreateUser not to be called, got %d calls", len(env.coreRpc.createdUsers))
			}
		})
	}
}

func TestRegisterLogicsRejectWhenRegistrationDisabled(t *testing.T) {
	for name, call := range registerCalls() {
		t.Run(name, func(t *testing.T) {
			env := newTestEnv(t, "disable", stuffRole(), newTestEnforcer(t, testCasbinModel))

			err := call(env)

			assertRegisterForbidden(t, err)
			if len(env.coreRpc.createdUsers) != 0 {
				t.Fatalf("expected CreateUser not to be called, got %d calls", len(env.coreRpc.createdUsers))
			}
		})
	}
}

func TestRegisterLogicsCreateUserWithStuffRole(t *testing.T) {
	for name, call := range registerCalls() {
		t.Run(name, func(t *testing.T) {
			env := newTestEnv(t, registerVerifyByCall[name], stuffRole(), newTestEnforcer(t, testCasbinModel))

			if err := call(env); err != nil {
				t.Fatalf("expected registration to succeed, got %v", err)
			}
			if len(env.coreRpc.createdUsers) != 1 {
				t.Fatalf("expected CreateUser to be called once, got %d calls", len(env.coreRpc.createdUsers))
			}
			roleIds := env.coreRpc.createdUsers[0].RoleIds
			if len(roleIds) != 1 || roleIds[0] != 2 {
				t.Fatalf("expected role ids [2], got %v", roleIds)
			}
		})
	}
}
