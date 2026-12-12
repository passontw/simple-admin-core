package authority

import (
	"context"

	"github.com/suyuan32/simple-admin-core/rpc/ent/plan"
	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/internal/utils/dberrorhandler"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetPlanApiAuthorityLogic struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
	logx.Logger
}

func NewGetPlanApiAuthorityLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetPlanApiAuthorityLogic {
	return &GetPlanApiAuthorityLogic{
		ctx:    ctx,
		svcCtx: svcCtx,
		Logger: logx.WithContext(ctx),
	}
}

func (l *GetPlanApiAuthorityLogic) GetPlanApiAuthority(in *core.IDReq) (*core.PlanApiAuthorityResp, error) {
	apiIDs, err := l.svcCtx.DB.Plan.Query().Where(plan.ID(in.Id)).QueryApis().IDs(l.ctx)
	if err != nil {
		return nil, dberrorhandler.DefaultEntError(l.Logger, err, in)
	}

	return &core.PlanApiAuthorityResp{ApiIds: apiIDs}, nil
}
