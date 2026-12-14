package logic

import (
	"context"

	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetPlanMenuAuthorityLogic struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
	logx.Logger
}

func NewGetPlanMenuAuthorityLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetPlanMenuAuthorityLogic {
	return &GetPlanMenuAuthorityLogic{
		ctx:    ctx,
		svcCtx: svcCtx,
		Logger: logx.WithContext(ctx),
	}
}

// group: authority
func (l *GetPlanMenuAuthorityLogic) GetPlanMenuAuthority(in *core.IDReq) (*core.PlanMenuAuthorityResp, error) {
	// todo: add your logic here and delete this line

	return &core.PlanMenuAuthorityResp{}, nil
}
