package logic

import (
	"context"

	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetTenantByNameLogic struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
	logx.Logger
}

func NewGetTenantByNameLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetTenantByNameLogic {
	return &GetTenantByNameLogic{
		ctx:    ctx,
		svcCtx: svcCtx,
		Logger: logx.WithContext(ctx),
	}
}

// group: tenant
func (l *GetTenantByNameLogic) GetTenantByName(in *core.TenantNameReq) (*core.TenantInfo, error) {
	// todo: add your logic here and delete this line

	return &core.TenantInfo{}, nil
}
