package role

import (
	"context"
	"regexp"

	entsql "entgo.io/ent/dialect/sql"

	"github.com/suyuan32/simple-admin-core/rpc/ent"
	"github.com/suyuan32/simple-admin-core/rpc/internal/utils/entx"

	"github.com/suyuan32/simple-admin-common/utils/pointy"

	"github.com/suyuan32/simple-admin-core/rpc/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/internal/utils/dberrorhandler"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"

	"github.com/zeromicro/go-zero/core/errorx"
	"github.com/zeromicro/go-zero/core/logx"

	"github.com/suyuan32/simple-admin-common/i18n"
)

var roleCodePattern = regexp.MustCompile(`^[a-zA-Z0-9]{1,15}$`)

type UpdateRoleLogic struct {
	ctx    context.Context
	svcCtx *svc.ServiceContext
	logx.Logger
}

func NewUpdateRoleLogic(ctx context.Context, svcCtx *svc.ServiceContext) *UpdateRoleLogic {
	return &UpdateRoleLogic{
		ctx:    ctx,
		svcCtx: svcCtx,
		Logger: logx.WithContext(ctx),
	}
}

func (l *UpdateRoleLogic) UpdateRole(in *core.RoleInfo) (*core.BaseResp, error) {
	if in.Code != nil && !roleCodePattern.MatchString(*in.Code) {
		return nil, errorx.NewInvalidArgumentError("role.codeInvalid")
	}

	err := entx.WithTx(l.ctx, l.svcCtx.DB, func(tx *ent.Tx) error {
		origin, err := tx.Role.Get(l.ctx, *in.Id)
		if err != nil {
			return err
		}

		err = tx.Role.UpdateOneID(*in.Id).
			SetNotNilStatus(pointy.GetStatusPointer(in.Status)).
			SetNotNilName(in.Name).
			SetNotNilCode(in.Code).
			SetNotNilRemark(in.Remark).
			SetNotNilSort(in.Sort).
			SetNotNilDataScope(in.DataScope).
			Exec(l.ctx)
		if err != nil {
			return err
		}

		if in.Code != nil && origin.Code != *in.Code {
			query, args := entsql.Dialect(l.svcCtx.Config.DatabaseConf.Type).
				Update("casbin_rules").Set("v0", *in.Code).Where(entsql.EQ("v0", origin.Code)).Query()
			_, err = tx.ExecContext(l.ctx, query, args...)
			if err != nil {
				return err
			}
		}

		return nil
	})

	if err != nil {
		return nil, dberrorhandler.DefaultEntError(l.Logger, err, in)
	}
	return &core.BaseResp{Msg: i18n.UpdateSuccess}, nil
}
