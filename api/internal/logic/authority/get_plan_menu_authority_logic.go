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

type GetPlanMenuAuthorityLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewGetPlanMenuAuthorityLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetPlanMenuAuthorityLogic {
	return &GetPlanMenuAuthorityLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *GetPlanMenuAuthorityLogic) GetPlanMenuAuthority(req *types.IDReq) (resp *types.PlanMenuAuthorityResp, err error) {
	data, err := l.svcCtx.CoreRpc.GetPlanMenuAuthority(l.ctx, &core.IDReq{Id: req.Id})
	if err != nil {
		return nil, err
	}
	return &types.PlanMenuAuthorityResp{
		Data: types.PlanMenuAuthorityInfo{
			MenuIds: data.MenuIds,
		},
	}, nil
}
