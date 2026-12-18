// Code scaffolded by goctl. Safe to edit.
// goctl 1.10.1

package authority

import (
	"context"

	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/api/internal/types"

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
	// todo: add your logic here and delete this line

	return
}
