package logic

import (
	"context"

	entplan "github.com/suyuan32/simple-admin-core/rpc/ent/plan"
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

// group: authority
func (l *GetPlanApiAuthorityLogic) GetPlanApiAuthority(in *core.IDReq) (*core.PlanApiAuthorityResp, error) {
	plan, err := l.svcCtx.DB.Plan.Query().
		Where(entplan.ID(in.Id)).
		WithApis().
		Only(l.ctx)
	if err != nil {
		return nil, dberrorhandler.DefaultEntError(l.Logger, err, in)
	}

	var apiIds []uint64
	for _, a := range plan.Edges.Apis {
		apiIds = append(apiIds, a.ID)
	}

	return &core.PlanApiAuthorityResp{ApiIds: apiIds}, nil
}
