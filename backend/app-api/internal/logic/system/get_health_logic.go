// Code scaffolded by goctl. Safe to edit.
// goctl 1.11.0

package system

import (
	"context"

	"github.com/suyuan32/simple-admin-core/app-api/internal/svc"
	"github.com/suyuan32/simple-admin-core/app-api/internal/types"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetHealthLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewGetHealthLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetHealthLogic {
	return &GetHealthLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *GetHealthLogic) GetHealth() (resp *types.BaseMsgResp, err error) {
	return &types.BaseMsgResp{Msg: "ok"}, nil
}
