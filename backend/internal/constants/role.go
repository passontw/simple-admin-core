// Package constants 存放跨服務共用的常數。
package constants

// 角色代碼，由 backend/cmd/seed 建立，Casbin 以此作為主體。
const (
	RoleAdminCode  = "001" // 超級管理員
	RoleStaffCode  = "002" // 員工
	RoleMemberCode = "003" // App 會員，沒有任何 Casbin 政策
)
