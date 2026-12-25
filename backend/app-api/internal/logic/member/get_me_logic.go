package member

import (
	"context"

	"github.com/zeromicro/go-zero/core/errorx"
	"github.com/zeromicro/go-zero/core/logx"

	"github.com/suyuan32/simple-admin-core/app-api/internal/svc"
	"github.com/suyuan32/simple-admin-core/app-api/internal/types"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"
)

type GetMeLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewGetMeLogic(ctx context.Context, svcCtx *svc.ServiceContext) *GetMeLogic {
	return &GetMeLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

// GetMe 以 JWT 內的 userId 取得目前會員的基本資料。
func (l *GetMeLogic) GetMe() (resp *types.MemberInfoResp, err error) {
	userID, ok := l.ctx.Value("userId").(string)
	if !ok || userID == "" {
		return nil, errorx.NewApiErrorWithoutMsg(401)
	}

	user, err := l.svcCtx.CoreRpc.GetUserById(l.ctx, &core.UUIDReq{Id: userID})
	if err != nil {
		return nil, err
	}

	return &types.MemberInfoResp{
		BaseDataInfo: types.BaseDataInfo{Msg: l.svcCtx.Trans.Trans(l.ctx, "common.success")},
		Data: types.MemberInfo{
			Id:       user.GetId(),
			Username: user.GetUsername(),
			Nickname: user.GetNickname(),
		},
	}, nil
}
