package plan

import (
	"context"

	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/internal/utils/dberrorhandler"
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

func (l *GetPlanByIdLogic) GetPlanById(in *core.IDReq) (*core.PlanInfo, error) {
	result, err := l.svcCtx.DB.Plan.Get(l.ctx, in.Id)
	if err != nil {
		return nil, dberrorhandler.DefaultEntError(l.Logger, err, in)
	}
	status := uint32(result.Status)
	return &core.PlanInfo{
		Id:          &result.ID,
		CreatedAt:   func() *int64 { t := result.CreatedAt.UnixMilli(); return &t }(),
		UpdatedAt:   func() *int64 { t := result.UpdatedAt.UnixMilli(); return &t }(),
		Status:      &status,
		Name:        &result.Name,
		Description: &result.Description,
		Price:       &result.Price,
		Remark:      &result.Remark,
	}, nil
}
