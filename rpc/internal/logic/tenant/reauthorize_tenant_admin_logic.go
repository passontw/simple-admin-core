package tenant

import (
	"context"
	"errors"

	entplan "github.com/suyuan32/simple-admin-core/rpc/ent/plan"
	enttenant "github.com/suyuan32/simple-admin-core/rpc/ent/tenant"
	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/internal/utils/dberrorhandler"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"

	"github.com/zeromicro/go-zero/core/logx"
)

type ReauthorizeTenantAdminLogic struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
	logx.Logger
}

func NewReauthorizeTenantAdminLogic(ctx context.Context, svcCtx *svc.ServiceContext) *ReauthorizeTenantAdminLogic {
	return &ReauthorizeTenantAdminLogic{
		ctx:    ctx,
		svcCtx: svcCtx,
		Logger: logx.WithContext(ctx),
	}
}

func (l *ReauthorizeTenantAdminLogic) ReauthorizeTenantAdmin(in *core.IDReq) (*core.TenantAdminPoliciesResp, error) {
	t, err := l.svcCtx.DB.Tenant.Query().
		Where(enttenant.ID(in.Id)).
		Only(l.ctx)
	if err != nil {
		return nil, dberrorhandler.DefaultEntError(l.Logger, err, in)
	}

	if t.AdminRoleCode == "" {
		return nil, errors.New("tenant has no admin role code")
	}

	plan, err := l.svcCtx.DB.Plan.Query().
		Where(entplan.ID(t.PlanID)).
		WithApis().
		Only(l.ctx)
	if err != nil {
		return nil, dberrorhandler.DefaultEntError(l.Logger, err, in)
	}

	var policies []*core.ApiInfo
	for _, a := range plan.Edges.Apis {
		path := a.Path
		method := a.Method
		policies = append(policies, &core.ApiInfo{Path: &path, Method: &method})
	}

	return &core.TenantAdminPoliciesResp{
		RoleCode:    t.AdminRoleCode,
		ApiPolicies: policies,
	}, nil
}
