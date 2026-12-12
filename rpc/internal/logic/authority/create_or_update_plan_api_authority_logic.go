package authority

import (
	"context"

	"github.com/suyuan32/simple-admin-common/i18n"

	"github.com/suyuan32/simple-admin-core/rpc/ent"
	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/internal/utils/dberrorhandler"
	"github.com/suyuan32/simple-admin-core/rpc/internal/utils/entx"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"

	"github.com/zeromicro/go-zero/core/logx"
)

type CreateOrUpdatePlanApiAuthorityLogic struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
	logx.Logger
}

func NewCreateOrUpdatePlanApiAuthorityLogic(ctx context.Context, svcCtx *svc.ServiceContext) *CreateOrUpdatePlanApiAuthorityLogic {
	return &CreateOrUpdatePlanApiAuthorityLogic{
		ctx:    ctx,
		svcCtx: svcCtx,
		Logger: logx.WithContext(ctx),
	}
}

func (l *CreateOrUpdatePlanApiAuthorityLogic) CreateOrUpdatePlanApiAuthority(in *core.PlanApiAuthorityReq) (*core.BaseResp, error) {
	err := entx.WithTx(l.ctx, l.svcCtx.DB, func(tx *ent.Tx) error {
		if err := tx.Plan.UpdateOneID(in.PlanId).ClearApis().Exec(l.ctx); err != nil {
			return err
		}
		return tx.Plan.UpdateOneID(in.PlanId).AddAPIIDs(in.ApiIds...).Exec(l.ctx)
	})
	if err != nil {
		return nil, dberrorhandler.DefaultEntError(l.Logger, err, in)
	}

	return &core.BaseResp{Msg: i18n.UpdateSuccess}, nil
}
