package logic

import (
	"context"

	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetPlanListLogic struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
	logx.Logger
}

func NewGetPlanListLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetPlanListLogic {
	return &GetPlanListLogic{
		ctx:    ctx,
		svcCtx: svcCtx,
		Logger: logx.WithContext(ctx),
	}
}

// group: plan
func (l *GetPlanListLogic) GetPlanList(in *core.PlanListReq) (*core.PlanListResp, error) {
	// todo: add your logic here and delete this line

	return &core.PlanListResp{}, nil
}
