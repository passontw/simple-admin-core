package plan

import (
	"context"

	"github.com/suyuan32/simple-admin-common/utils/pointy"
	"github.com/suyuan32/simple-admin-core/rpc/ent"
	"github.com/suyuan32/simple-admin-core/rpc/ent/plan"
	"github.com/suyuan32/simple-admin-core/rpc/ent/predicate"
	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/internal/utils/dberrorhandler"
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

func (l *GetPlanListLogic) GetPlanList(in *core.PlanListReq) (*core.PlanListResp, error) {
	var predicates []predicate.Plan
	if in.Name != nil {
		predicates = append(predicates, plan.NameContains(*in.Name))
	}
	if in.Status != nil {
		predicates = append(predicates, plan.StatusEQ(uint8(*in.Status)))
	}

	result, err := l.svcCtx.DB.Plan.Query().Where(predicates...).Page(l.ctx, in.Page, in.PageSize, func(pager *ent.PlanPager) {
		pager.Order = ent.Asc(plan.FieldID)
	})
	if err != nil {
		return nil, dberrorhandler.DefaultEntError(l.Logger, err, in)
	}

	resp := &core.PlanListResp{}
	resp.Total = result.PageDetails.Total

	for _, v := range result.List {
		resp.Data = append(resp.Data, &core.PlanInfo{
			Id:          &v.ID,
			CreatedAt:   pointy.GetPointer(v.CreatedAt.UnixMilli()),
			UpdatedAt:   pointy.GetPointer(v.UpdatedAt.UnixMilli()),
			Status:      pointy.GetPointer(uint32(v.Status)),
			Name:        &v.Name,
			Description: &v.Description,
			Price:       &v.Price,
			Remark:      &v.Remark,
		})
	}

	return resp, nil
}
