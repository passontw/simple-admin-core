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

type CreateOrUpdatePlanMenuAuthorityLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewCreateOrUpdatePlanMenuAuthorityLogic(ctx context.Context, svcCtx *svc.ServiceContext) *CreateOrUpdatePlanMenuAuthorityLogic {
	return &CreateOrUpdatePlanMenuAuthorityLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *CreateOrUpdatePlanMenuAuthorityLogic) CreateOrUpdatePlanMenuAuthority(req *types.PlanMenuAuthorityReq) (resp *types.BaseMsgResp, err error) {
	data, err := l.svcCtx.CoreRpc.CreateOrUpdatePlanMenuAuthority(l.ctx, &core.PlanMenuAuthorityReq{
		PlanId:  req.PlanId,
		MenuIds: req.MenuIds,
	})
	if err != nil {
		return nil, err
	}
	return &types.BaseMsgResp{Msg: l.svcCtx.Trans.Trans(l.ctx, data.Msg)}, nil
}
