package authority

import (
	"context"

	"github.com/suyuan32/simple-admin-core/rpc/ent/plan"
	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/internal/utils/dberrorhandler"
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

func (l *GetPlanMenuAuthorityLogic) GetPlanMenuAuthority(in *core.IDReq) (*core.PlanMenuAuthorityResp, error) {
	menuIDs, err := l.svcCtx.DB.Plan.Query().Where(plan.ID(in.Id)).QueryMenus().IDs(l.ctx)
	if err != nil {
		return nil, dberrorhandler.DefaultEntError(l.Logger, err, in)
	}

	return &core.PlanMenuAuthorityResp{MenuIds: menuIDs}, nil
}
