package auth

import (
	"context"
	"errors"
	"net/http"
	"testing"

	"github.com/suyuan32/simple-admin-common/enum/common"
	"github.com/suyuan32/simple-admin-common/i18n"
	"github.com/suyuan32/simple-admin-common/utils/encrypt"
	"github.com/suyuan32/simple-admin-common/utils/pointy"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"

	"github.com/suyuan32/simple-admin-core/internal/errorresponse"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"
)

type keyTranslator struct{}

func (keyTranslator) Trans(_ context.Context, msgId string) string { return msgId }

func newUser(password string, status uint32, roleCodes ...string) *core.UserInfo {
	return &core.UserInfo{
		Password:  pointy.GetPointer(encrypt.BcryptEncrypt(password)),
		Status:    pointy.GetPointer(status),
		RoleCodes: roleCodes,
	}
}

func TestVerifyMember(t *testing.T) {
	normal := uint32(common.StatusNormal)
	banned := uint32(common.StatusBanned)
	noPassword := &core.UserInfo{RoleCodes: []string{"003"}}

	cases := []struct {
		name     string
		user     *core.UserInfo
		password string
		wantKey  string
	}{
		{"會員且密碼正確", newUser("secret", normal, "003"), "secret", ""},
		{"多角色含管理角色不可登入", newUser("secret", normal, "002", "003"), "secret", wrongUsernameOrPasswordKey},
		{"管理員被拒且訊息同帳密錯誤", newUser("secret", normal, "001"), "secret", wrongUsernameOrPasswordKey},
		{"員工被拒", newUser("secret", normal, "002"), "secret", wrongUsernameOrPasswordKey},
		{"無角色被拒", newUser("secret", normal), "secret", wrongUsernameOrPasswordKey},
		{"會員密碼錯誤", newUser("secret", normal, "003"), "wrong", wrongUsernameOrPasswordKey},
		{"沒有密碼雜湊", noPassword, "secret", wrongUsernameOrPasswordKey},
		{"停用會員且密碼正確", newUser("secret", banned, "003"), "secret", userBannedKey},
		{"停用會員但密碼錯誤不洩漏停用", newUser("secret", banned, "003"), "wrong", wrongUsernameOrPasswordKey},
	}
	handle := errorresponse.NewErrorHandler(keyTranslator{})

	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			err := verifyMember(c.user, c.password)
			if c.wantKey == "" {
				if err != nil {
					t.Fatalf("unexpected error: %v", err)
				}
				return
			}
			if err == nil {
				t.Fatalf("want error %q, got nil", c.wantKey)
			}
			httpStatus, body := handle(context.Background(), err)
			if httpStatus != http.StatusBadRequest {
				t.Errorf("http status = %d, want 400", httpStatus)
			}
			if got := body.(errorresponse.Body); got.Code != int(codes.InvalidArgument) || got.Msg != c.wantKey {
				t.Errorf("body = %+v, want code 3 msg %q", got, c.wantKey)
			}
		})
	}
}

func TestIsTargetNotFound(t *testing.T) {
	cases := []struct {
		name string
		err  error
		want bool
	}{
		{"查無目標", status.Error(codes.NotFound, i18n.TargetNotFound), true},
		{"其他 gRPC 錯誤", status.Error(codes.Internal, "boom"), false},
		{"非 gRPC 錯誤", errors.New("plain"), false},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := isTargetNotFound(c.err); got != c.want {
				t.Errorf("isTargetNotFound = %v, want %v", got, c.want)
			}
		})
	}
}
