package logic

import (
	"context"

	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetPlanByIdLogic struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
	logx.Logger
}

func NewGetPlanByIdLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetPlanByIdLogic {
	return &GetPlanByIdLogic{
		ctx:    ctx,
		svcCtx: svcCtx,
		Logger: logx.WithContext(ctx),
	}
}

// group: plan
func (l *GetPlanByIdLogic) GetPlanById(in *core.IDReq) (*core.PlanInfo, error) {
	// todo: add your logic here and delete this line

	return &core.PlanInfo{}, nil
}
