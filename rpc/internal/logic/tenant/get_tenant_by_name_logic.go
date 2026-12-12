package tenant

import (
	"context"

	"github.com/suyuan32/simple-admin-common/utils/pointy"

	"github.com/suyuan32/simple-admin-core/rpc/ent/tenant"
	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/internal/utils/dberrorhandler"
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

func (l *GetTenantByNameLogic) GetTenantByName(in *core.TenantNameReq) (*core.TenantInfo, error) {
	result, err := l.svcCtx.DB.Tenant.Query().Where(tenant.NameEQ(in.Name)).Only(l.ctx)
	if err != nil {
		return nil, dberrorhandler.DefaultEntError(l.Logger, err, in)
	}

	return &core.TenantInfo{
		Id:            &result.ID,
		CreatedAt:     pointy.GetPointer(result.CreatedAt.UnixMilli()),
		UpdatedAt:     pointy.GetPointer(result.UpdatedAt.UnixMilli()),
		Status:        pointy.GetPointer(uint32(result.Status)),
		Name:          &result.Name,
		ContactName:   &result.ContactName,
		ContactMobile: &result.ContactMobile,
		Email:         &result.Email,
		Remark:        &result.Remark,
		ExpiredAt:     pointy.GetPointer(result.ExpiredAt.UnixMilli()),
		PlanId:        &result.PlanID,
		AdminRoleCode: &result.AdminRoleCode,
	}, nil
}
