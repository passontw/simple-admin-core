package dberrorhandler

import (
	"context"
	"errors"
	"strings"
	"testing"

	"github.com/suyuan32/simple-admin-common/utils/pointy"
	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/core/logx/logtest"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"

	"github.com/suyuan32/simple-admin-core/rpc/ent"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"
)

func TestDefaultEntErrorReportsNotFound(t *testing.T) {
	err := DefaultEntError(logx.WithContext(context.Background()), &ent.NotFoundError{}, nil)

	if got := status.Code(err); got != codes.NotFound {
		t.Errorf("code = %s, want %s", got, codes.NotFound)
	}
}

// 請求內容可能含密碼，不論錯誤種類都不得寫入日誌，但仍要保留錯誤訊息。
func TestDefaultEntErrorDoesNotLogRequestDetail(t *testing.T) {
	const fakePassword = "S2aFakePassw0rd-9f3c"
	detail := &core.UserInfo{Username: pointy.GetPointer("alice"), Password: pointy.GetPointer(fakePassword)}

	tests := map[string]error{
		"not found":    &ent.NotFoundError{},
		"constraint":   &ent.ConstraintError{},
		"not singular": &ent.NotSingularError{},
		"other":        errors.New("connection refused"),
	}

	for name, entErr := range tests {
		t.Run(name, func(t *testing.T) {
			logs := logtest.NewCollector(t)

			_ = DefaultEntError(logx.WithContext(context.Background()), entErr, detail)

			if strings.Contains(logs.String(), fakePassword) {
				t.Fatalf("log contains request detail: %s", logs.String())
			}
			if !strings.Contains(logs.String(), entErr.Error()) {
				t.Fatalf("log lost the error message: %s", logs.String())
			}
		})
	}
}
