// Code scaffolded by goctl. Safe to edit.
// goctl 1.10.1

package authority

import (
	"context"

	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/api/internal/types"

	"github.com/zeromicro/go-zero/core/logx"
)

type CreateOrUpdatePlanApiAuthorityLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewCreateOrUpdatePlanApiAuthorityLogic(ctx context.Context, svcCtx *svc.ServiceContext) *CreateOrUpdatePlanApiAuthorityLogic {
	return &CreateOrUpdatePlanApiAuthorityLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *CreateOrUpdatePlanApiAuthorityLogic) CreateOrUpdatePlanApiAuthority(req *types.PlanApiAuthorityReq) (resp *types.BaseMsgResp, err error) {
	// todo: add your logic here and delete this line

	return
}
