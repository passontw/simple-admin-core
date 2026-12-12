package plan

import (
	"context"

	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/api/internal/types"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"
	"github.com/zeromicro/go-zero/core/logx"
)

type UpdatePlanLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewUpdatePlanLogic(ctx context.Context, svcCtx *svc.ServiceContext) *UpdatePlanLogic {
	return &UpdatePlanLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *UpdatePlanLogic) UpdatePlan(req *types.PlanInfo) (resp *types.BaseMsgResp, err error) {
	data, err := l.svcCtx.CoreRpc.UpdatePlan(l.ctx, &core.PlanInfo{
		Id:          req.Id,
		Status:      req.Status,
		Name:        req.Name,
		Description: req.Description,
		Price:       req.Price,
		Remark:      req.Remark,
	})
	if err != nil {
		return nil, err
	}
	return &types.BaseMsgResp{Msg: l.svcCtx.Trans.Trans(l.ctx, data.Msg)}, nil
}
