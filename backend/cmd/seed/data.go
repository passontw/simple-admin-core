package main

import (
	"net/http"

	"github.com/suyuan32/simple-admin-core/internal/constants"
)

const (
	roleAdminCode  = constants.RoleAdminCode
	roleStaffCode  = constants.RoleStaffCode
	roleMemberCode = constants.RoleMemberCode

	adminUsername      = "admin"
	memberDemoUsername = "demo"
)

type roleSeed struct {
	Name   string
	Code   string
	Remark string
	Sort   uint32
}

var (
	adminRole  = roleSeed{Name: "role.admin", Code: roleAdminCode, Remark: "超級管理員", Sort: 1}
	staffRole  = roleSeed{Name: "role.stuff", Code: roleStaffCode, Remark: "普通員工", Sort: 2}
	memberRole = roleSeed{Name: "role.member", Code: roleMemberCode, Remark: "會員", Sort: 3}
)

type apiSeed struct {
	Method      string
	Path        string
	Description string
	Group       string
	// Required 對應 apis.is_required，沿用原 init 資料的標記。
	Required bool
	// StaffAccess 為使用者自助類路由，員工角色（002）可呼叫。
	StaffAccess bool
}

// webAPIs 對應 web-api 目前註冊的路由（healthz、version 不經授權，不收錄）。
var webAPIs = []apiSeed{
	{http.MethodPost, "/user/login", "apiDesc.userLogin", "user", true, false},
	{http.MethodGet, "/captcha", "apiDesc.captcha", "captcha", true, false},
	{http.MethodGet, "/user/info", "apiDesc.userInfo", "user", true, true},
	{http.MethodGet, "/user/perm", "apiDesc.userPermissions", "user", true, true},
	{http.MethodGet, "/user/profile", "apiDesc.userProfile", "user", true, true},
	{http.MethodPost, "/user/profile", "apiDesc.updateProfile", "user", true, true},
	{http.MethodGet, "/user/logout", "apiDesc.logout", "user", true, true},
	{http.MethodGet, "/user/refresh_token", "apiDesc.refreshToken", "user", false, true},
	{http.MethodGet, "/user/access_token", "apiDesc.accessToken", "user", false, true},
	{http.MethodPost, "/user/change_password", "apiDesc.userChangePassword", "user", true, true},

	{http.MethodPost, "/user/create", "apiDesc.createUser", "user", false, false},
	{http.MethodPost, "/user/update", "apiDesc.updateUser", "user", false, false},
	{http.MethodPost, "/user/delete", "apiDesc.deleteUser", "user", false, false},
	{http.MethodPost, "/user/list", "apiDesc.userList", "user", false, false},
	{http.MethodPost, "/user", "apiDesc.getUserById", "user", false, false},
	{http.MethodPost, "/user/force_logout", "強制使用者登出", "user", false, false},

	{http.MethodPost, "/role/create", "apiDesc.createRole", "role", false, false},
	{http.MethodPost, "/role/update", "apiDesc.updateRole", "role", false, false},
	{http.MethodPost, "/role/delete", "apiDesc.deleteRole", "role", false, false},
	{http.MethodPost, "/role/list", "apiDesc.roleList", "role", false, false},
	{http.MethodPost, "/role", "apiDesc.getRoleById", "role", false, false},

	{http.MethodPost, "/authority/api/create_or_update", "apiDesc.createOrUpdateApiAuthority", "authority", false, false},
	{http.MethodPost, "/authority/api/role", "apiDesc.APIAuthorityOfRole", "authority", false, false},

	{http.MethodGet, "/api/list", "apiDesc.APIList", "api", false, false},
}

const apiServiceName = "Core"

// casbinPolicies 回傳角色代碼對應的 Casbin 政策（角色代碼、路徑、方法）。
// 超級管理員擁有全部 API；員工只擁有使用者自助類路由。
func casbinPolicies() [][]string {
	var policies [][]string
	for _, api := range webAPIs {
		policies = append(policies, []string{roleAdminCode, api.Path, api.Method})
		if api.StaffAccess {
			policies = append(policies, []string{roleStaffCode, api.Path, api.Method})
		}
	}
	return policies
}
