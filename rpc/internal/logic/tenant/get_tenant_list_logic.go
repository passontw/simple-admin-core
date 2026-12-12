package tenant

import (
	"context"

	"github.com/suyuan32/simple-admin-common/utils/pointy"

	"github.com/suyuan32/simple-admin-core/rpc/ent"
	"github.com/suyuan32/simple-admin-core/rpc/ent/predicate"
	"github.com/suyuan32/simple-admin-core/rpc/ent/tenant"
	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/internal/utils/dberrorhandler"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetTenantListLogic struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
	logx.Logger
}

func NewGetTenantListLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetTenantListLogic {
	return &GetTenantListLogic{
		ctx:    ctx,
		svcCtx: svcCtx,
		Logger: logx.WithContext(ctx),
	}
}

func (l *GetTenantListLogic) GetTenantList(in *core.TenantListReq) (*core.TenantListResp, error) {
	var predicates []predicate.Tenant
	if in.Name != nil {
		predicates = append(predicates, tenant.NameContains(*in.Name))
	}
	if in.Status != nil {
		predicates = append(predicates, tenant.StatusEQ(uint8(*in.Status)))
	}

	result, err := l.svcCtx.DB.Tenant.Query().Where(predicates...).Page(l.ctx, in.Page, in.PageSize, func(pager *ent.TenantPager) {
		pager.Order = ent.Asc(tenant.FieldID)
	})
	if err != nil {
		return nil, dberrorhandler.DefaultEntError(l.Logger, err, in)
	}

	resp := &core.TenantListResp{}
	resp.Total = result.PageDetails.Total

	for _, v := range result.List {
		resp.Data = append(resp.Data, &core.TenantInfo{
			Id:            &v.ID,
			CreatedAt:     pointy.GetPointer(v.CreatedAt.UnixMilli()),
			UpdatedAt:     pointy.GetPointer(v.UpdatedAt.UnixMilli()),
			Status:        pointy.GetPointer(uint32(v.Status)),
			Name:          &v.Name,
			ContactName:   &v.ContactName,
			ContactMobile: &v.ContactMobile,
			Email:         &v.Email,
			Remark:        &v.Remark,
			ExpiredAt:     pointy.GetPointer(v.ExpiredAt.UnixMilli()),
			PlanId:        &v.PlanID,
			AdminRoleCode: &v.AdminRoleCode,
		})
	}

	return resp, nil
}
