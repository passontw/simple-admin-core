// Code scaffolded by goctl. Safe to edit.
// goctl 1.10.1

package plan

import (
	"context"

	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/api/internal/types"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetPlanListLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewGetPlanListLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetPlanListLogic {
	return &GetPlanListLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *GetPlanListLogic) GetPlanList(req *types.PlanListReq) (resp *types.PlanListResp, err error) {
	// todo: add your logic here and delete this line

	return
}
