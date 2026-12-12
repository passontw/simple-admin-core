// Code scaffolded by goctl. Safe to edit.
// goctl 1.10.1

package authority

import (
	"context"

	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/api/internal/types"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"
	"github.com/zeromicro/go-zero/core/logx"
)

type GetPlanApiAuthorityLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewGetPlanApiAuthorityLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetPlanApiAuthorityLogic {
	return &GetPlanApiAuthorityLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *GetPlanApiAuthorityLogic) GetPlanApiAuthority(req *types.IDReq) (resp *types.PlanApiAuthorityResp, err error) {
	data, err := l.svcCtx.CoreRpc.GetPlanApiAuthority(l.ctx, &core.IDReq{Id: req.Id})
	if err != nil {
		return nil, err
	}
	return &types.PlanApiAuthorityResp{
		Data: types.PlanApiAuthorityInfo{
			ApiIds: data.ApiIds,
		},
	}, nil
}
