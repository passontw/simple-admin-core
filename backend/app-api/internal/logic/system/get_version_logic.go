// Code scaffolded by goctl. Safe to edit.
// goctl 1.11.0

package system

import (
	"context"

	"github.com/suyuan32/simple-admin-core/app-api/internal/config"
	"github.com/suyuan32/simple-admin-core/app-api/internal/svc"
	"github.com/suyuan32/simple-admin-core/app-api/internal/types"

	"github.com/zeromicro/go-zero/core/logx"
)

type GetVersionLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewGetVersionLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetVersionLogic {
	return &GetVersionLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

func (l *GetVersionLogic) GetVersion() (resp *types.VersionResp, err error) {
	return &types.VersionResp{
		BaseDataInfo: types.BaseDataInfo{Msg: l.svcCtx.Trans.Trans(l.ctx, "common.success")},
		Data:         types.VersionInfo{Version: config.AppVersion},
	}, nil
}
