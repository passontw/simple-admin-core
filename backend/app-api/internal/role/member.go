// Package role 定義 app-api 允許登入的角色。
package role

import "strings"

// MemberCode 是會員角色代碼（名稱 role.member），由 seed 建立。
const MemberCode = "003"

// HasMember 回傳角色代碼清單是否包含會員角色。
func HasMember(roleCodes []string) bool {
	for _, code := range roleCodes {
		if code == MemberCode {
			return true
		}
	}

	return false
}

// ClaimHasMember 判斷 JWT 的 roleId 宣告（以逗號分隔的角色代碼）是否包含會員角色。
func ClaimHasMember(roleIDClaim string) bool {
	return HasMember(strings.Split(roleIDClaim, ","))
}
