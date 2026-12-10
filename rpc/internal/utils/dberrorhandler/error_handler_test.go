package dberrorhandler

import (
	"context"
	"testing"

	"github.com/zeromicro/go-zero/core/logx"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"

	"github.com/suyuan32/simple-admin-core/rpc/ent"
)

func TestDefaultEntErrorReportsNotFound(t *testing.T) {
	err := DefaultEntError(logx.WithContext(context.Background()), &ent.NotFoundError{}, nil)

	if got := status.Code(err); got != codes.NotFound {
		t.Errorf("code = %s, want %s", got, codes.NotFound)
	}
}
