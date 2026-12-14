// Code scaffolded by goctl. Safe to edit.
// goctl 1.10.1

package tenant

import (
	"context"

	"github.com/suyuan32/simple-admin-common/i18n"
	"github.com/zeromicro/go-zero/core/errorx"
	"github.com/zeromicro/go-zero/core/logx"

	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/api/internal/types"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"
)

type ReauthorizeTenantAdminLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewReauthorizeTenantAdminLogic(ctx context.Context, svcCtx *svc.ServiceContext) *ReauthorizeTenantAdminLogic {
	return &ReauthorizeTenantAdminLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *ReauthorizeTenantAdminLogic) ReauthorizeTenantAdmin(req *types.IDReq) (resp *types.BaseMsgResp, err error) {
	result, err := l.svcCtx.CoreRpc.ReauthorizeTenantAdmin(l.ctx, &core.IDReq{Id: req.Id})
	if err != nil {
		return nil, err
	}

	oldPolicies, err := l.svcCtx.Casbin.GetFilteredPolicy(0, result.RoleCode)
	if err != nil {
		return nil, errorx.NewInternalError(err.Error())
	}

	if len(oldPolicies) != 0 {
		removeResult, err := l.svcCtx.Casbin.RemoveFilteredPolicy(0, result.RoleCode)
		if err != nil {
			return nil, errorx.NewInvalidArgumentError(err.Error())
		}
		if !removeResult {
			return nil, errorx.NewInvalidArgumentError("casbin.removeFailed")
		}
	}

	var policies [][]string
	for _, a := range result.ApiPolicies {
		policies = append(policies, []string{result.RoleCode, *a.Path, *a.Method})
	}

	if len(policies) > 0 {
		addResult, err := l.svcCtx.Casbin.AddPolicies(policies)
		if err != nil {
			return nil, errorx.NewInvalidArgumentError("casbin.addFailed")
		}
		if !addResult {
			return nil, errorx.NewInvalidArgumentError("casbin.addFailed")
		}
	}

	return &types.BaseMsgResp{Msg: l.svcCtx.Trans.Trans(l.ctx, i18n.UpdateSuccess)}, nil
}
