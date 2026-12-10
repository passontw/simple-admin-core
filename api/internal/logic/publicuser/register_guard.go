package publicuser

import (
	"context"
	"net/http"

	"github.com/suyuan32/simple-admin-common/enum/common"
	"github.com/zeromicro/go-zero/core/errorx"
	"github.com/zeromicro/go-zero/core/logx"

	"github.com/suyuan32/simple-admin-core/api/internal/svc"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"
)

const (
	superAdminRoleCode = "001"
	superAdminRoleName = "role.admin"
)

// privilegeEscalationEndpoints 為公開註冊的預設角色不得擁有的提權端點（皆為 POST），
// 路徑需與 api/internal/handler/routes.go 一致。
var privilegeEscalationEndpoints = []string{
	"/authority/api/create_or_update",
	"/authority/menu/create_or_update",
	"/user/create",
	"/user/update",
	"/role/update",
}

// ensureRegisterDefaultRoleIsSafe 確認公開註冊所指派的預設角色不具管理權限。
// 任何無法確認安全的情況（查詢失敗、停用、超級管理員、可呼叫提權端點、Casbin 錯誤）
// 一律拒絕註冊，安全性不依賴 DefaultRoleId 的設定值。
func ensureRegisterDefaultRoleIsSafe(ctx context.Context, svcCtx *svc.ServiceContext) error {
	defaultRoleId := svcCtx.Config.ProjectConf.DefaultRoleId
	logger := logx.WithContext(ctx)

	reject := func(reason string, fields ...logx.LogField) error {
		fields = append(fields, logx.Field("reason", reason), logx.Field("defaultRoleId", defaultRoleId))
		logger.Errorw("public registration rejected: default role is not safe for registration", fields...)
		return errorx.NewCodeAbortedError("login.registerTypeForbidden")
	}

	roleInfo, err := svcCtx.CoreRpc.GetRoleById(ctx, &core.IDReq{Id: defaultRoleId})
	if err != nil {
		return reject("failed to get default role", logx.Field("detail", err.Error()))
	}
	if roleInfo == nil {
		return reject("default role not found")
	}

	if roleInfo.GetStatus() != uint32(common.StatusNormal) {
		return reject("default role is not enabled", logx.Field("status", roleInfo.GetStatus()))
	}

	roleCode := roleInfo.GetCode()
	if roleCode == "" || roleCode == superAdminRoleCode {
		return reject("default role code is empty or super admin", logx.Field("roleCode", roleCode))
	}

	if roleInfo.GetName() == superAdminRoleName {
		return reject("default role is super admin", logx.Field("roleName", roleInfo.GetName()))
	}

	if svcCtx.Casbin == nil {
		return reject("casbin enforcer is not available")
	}

	for _, path := range privilegeEscalationEndpoints {
		allowed, err := svcCtx.Casbin.Enforce(roleCode, path, http.MethodPost)
		if err != nil {
			return reject("casbin enforce failed", logx.Field("roleCode", roleCode),
				logx.Field("path", path), logx.Field("detail", err.Error()))
		}
		if allowed {
			return reject("default role can access privilege escalation endpoint",
				logx.Field("roleCode", roleCode), logx.Field("path", path))
		}
	}

	return nil
}
