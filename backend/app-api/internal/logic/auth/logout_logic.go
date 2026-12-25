package auth

import (
	"context"
	"time"

	"github.com/suyuan32/simple-admin-common/i18n"
	"github.com/zeromicro/go-zero/core/errorx"
	"github.com/zeromicro/go-zero/core/logx"

	"github.com/suyuan32/simple-admin-core/app-api/internal/blacklist"
	"github.com/suyuan32/simple-admin-core/app-api/internal/middleware"
	"github.com/suyuan32/simple-admin-core/app-api/internal/svc"
	"github.com/suyuan32/simple-admin-core/app-api/internal/types"
)

const logoutSuccessKey = "login.logoutSuccessTitle"

type LogoutLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewLogoutLogic(ctx context.Context, svcCtx *svc.ServiceContext) *LogoutLogic {
	return &LogoutLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

// Logout 把目前的 token 寫入 Redis 黑名單，TTL 為剩餘有效期，之後所有受保護路由回 401。
func (l *LogoutLogic) Logout() (resp *types.BaseMsgResp, err error) {
	token, ok := middleware.TokenFromCtx(l.ctx)
	if !ok {
		return nil, errorx.NewApiErrorWithoutMsg(401)
	}

	ttl := blacklist.RemainingTTL(middleware.TokenExpFromCtx(l.ctx), time.Now())
	if err := l.svcCtx.Blacklist.Revoke(l.ctx, token, ttl); err != nil {
		l.Errorw("failed to revoke token", logx.Field("detail", err.Error()))
		return nil, errorx.NewInternalError(i18n.RedisError)
	}

	return &types.BaseMsgResp{Msg: l.svcCtx.Trans.Trans(l.ctx, logoutSuccessKey)}, nil
}
