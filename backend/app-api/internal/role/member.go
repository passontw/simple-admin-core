// Package role 定義 app-api 允許登入的角色。
package role

import (
	"strings"

	"github.com/suyuan32/simple-admin-core/internal/constants"
)

// MemberCode 是會員角色代碼（名稱 role.member），由 seed 建立。
const MemberCode = constants.RoleMemberCode

// IsMemberOnly 回傳角色代碼清單是否只有會員角色。
// 同時擁有管理角色的帳號不可登入 app-api，否則 app-api 簽發的 token 可用於 web-api。
func IsMemberOnly(roleCodes []string) bool {
	if len(roleCodes) == 0 {
		return false
	}
	for _, code := range roleCodes {
		if code != MemberCode {
			return false
		}
	}

	return true
}

// ClaimIsMemberOnly 判斷 JWT 的 roleId 宣告（以逗號分隔的角色代碼）是否只有會員角色。
func ClaimIsMemberOnly(roleIDClaim string) bool {
	return IsMemberOnly(strings.Split(roleIDClaim, ","))
}
