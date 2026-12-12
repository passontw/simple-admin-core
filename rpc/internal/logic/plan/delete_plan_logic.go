package plan

import (
	"context"

	"github.com/suyuan32/simple-admin-common/i18n"
	entplan "github.com/suyuan32/simple-admin-core/rpc/ent/plan"
	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/internal/utils/dberrorhandler"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"

	"github.com/zeromicro/go-zero/core/logx"
)

type DeletePlanLogic struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
	logx.Logger
}

func NewDeletePlanLogic(ctx context.Context, svcCtx *svc.ServiceContext) *DeletePlanLogic {
	return &DeletePlanLogic{
		ctx:    ctx,
		svcCtx: svcCtx,
		Logger: logx.WithContext(ctx),
	}
}

func (l *DeletePlanLogic) DeletePlan(in *core.IDsReq) (*core.BaseResp, error) {
	_, err := l.svcCtx.DB.Plan.Delete().Where(entplan.IDIn(in.Ids...)).Exec(l.ctx)
	if err != nil {
		return nil, dberrorhandler.DefaultEntError(l.Logger, err, in)
	}
	return &core.BaseResp{Msg: i18n.DeleteSuccess}, nil
}
