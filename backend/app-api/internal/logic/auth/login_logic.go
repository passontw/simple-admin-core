package auth

import (
	"context"
	"strings"
	"time"

	"github.com/suyuan32/simple-admin-common/enum/common"
	"github.com/suyuan32/simple-admin-common/i18n"
	"github.com/suyuan32/simple-admin-common/utils/encrypt"
	"github.com/suyuan32/simple-admin-common/utils/jwt"
	"github.com/suyuan32/simple-admin-common/utils/pointy"
	"github.com/zeromicro/go-zero/core/errorx"
	"github.com/zeromicro/go-zero/core/logx"
	"google.golang.org/grpc/status"

	"github.com/suyuan32/simple-admin-core/app-api/internal/role"
	"github.com/suyuan32/simple-admin-core/app-api/internal/svc"
	"github.com/suyuan32/simple-admin-core/app-api/internal/types"
	"github.com/suyuan32/simple-admin-core/internal/tokenid"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"
)

const (
	wrongUsernameOrPasswordKey = "login.wrongUsernameOrPassword"
	userBannedKey              = "login.userBanned"
	loginSuccessKey            = "login.loginSuccessTitle"
	tokenSource                = "core_user"
)

type LoginLogic struct {
	logx.Logger
	ctx    context.Context
	svcCtx *svc.ServiceContext
}

func NewLoginLogic(ctx context.Context, svcCtx *svc.ServiceContext) *LoginLogic {
	return &LoginLogic{
		Logger: logx.WithContext(ctx),
		ctx:    ctx,
		svcCtx: svcCtx,
	}
}

// verifyMember 驗證使用者是否可從 app-api 登入。
// 非會員角色、查無密碼與密碼錯誤一律回傳相同的「帳密錯誤」，避免洩漏帳號是否存在；
// 帳號狀態在密碼驗證通過後才檢查，未通過驗證者看不到停用訊息。
func verifyMember(user *core.UserInfo, password string) error {
	if !role.IsMemberOnly(user.RoleCodes) || user.Password == nil || !encrypt.BcryptCheck(password, *user.Password) {
		return errorx.NewCodeInvalidArgumentError(wrongUsernameOrPasswordKey)
	}

	if user.Status != nil && *user.Status != uint32(common.StatusNormal) {
		return errorx.NewCodeInvalidArgumentError(userBannedKey)
	}

	return nil
}

// isTargetNotFound 判斷 rpc 錯誤是否為「查無目標」。
func isTargetNotFound(err error) bool {
	grpcStatus, ok := status.FromError(err)
	return ok && grpcStatus.Message() == i18n.TargetNotFound
}

func (l *LoginLogic) Login(req *types.AppLoginReq) (resp *types.AppLoginResp, err error) {
	user, err := l.svcCtx.CoreRpc.GetUserByUsername(l.ctx, &core.UsernameReq{Username: req.Username})
	if err != nil {
		if isTargetNotFound(err) {
			return nil, errorx.NewCodeInvalidArgumentError(wrongUsernameOrPasswordKey)
		}
		return nil, err
	}

	if err := verifyMember(user, req.Password); err != nil {
		return nil, err
	}

	now := time.Now()
	token, err := jwt.NewJwtToken(l.svcCtx.Config.Auth.AccessSecret, now.Unix(), l.svcCtx.Config.Auth.AccessExpire,
		jwt.WithOption("userId", user.Id),
		jwt.WithOption("roleId", strings.Join(user.RoleCodes, ",")),
		jwt.WithOption("jti", tokenid.New()))
	if err != nil {
		l.Errorw("failed to sign jwt", logx.Field("detail", err.Error()))
		return nil, errorx.NewInternalError(i18n.Failed)
	}

	expiredAt := now.Add(time.Second * time.Duration(l.svcCtx.Config.Auth.AccessExpire)).UnixMilli()
	_, err = l.svcCtx.CoreRpc.CreateToken(l.ctx, &core.TokenInfo{
		Uuid:      user.Id,
		Token:     pointy.GetPointer(token),
		Source:    pointy.GetPointer(tokenSource),
		Status:    pointy.GetPointer(uint32(common.StatusNormal)),
		Username:  user.Username,
		ExpiredAt: pointy.GetPointer(expiredAt),
	})
	if err != nil {
		return nil, err
	}

	return &types.AppLoginResp{
		BaseDataInfo: types.BaseDataInfo{Msg: l.svcCtx.Trans.Trans(l.ctx, loginSuccessKey)},
		Data: types.AppLoginInfo{
			UserId: user.GetId(),
			Token:  token,
			Expire: uint64(expiredAt),
		},
	}, nil
}
