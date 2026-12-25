// Code scaffolded by goctl. Safe to edit.
// goctl 1.11.0

package auth

import (
	"net/http"

	"github.com/suyuan32/simple-admin-core/app-api/internal/logic/auth"
	"github.com/suyuan32/simple-admin-core/app-api/internal/svc"
	"github.com/zeromicro/go-zero/rest/httpx"
)

func LogoutHandler(svcCtx *svc.ServiceContext) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		l := auth.NewLogoutLogic(r.Context(), svcCtx)
		resp, err := l.Logout()
		if err != nil {
			err = svcCtx.Trans.TransError(r.Context(), err)
			httpx.ErrorCtx(r.Context(), w, err)
		} else {
			httpx.OkJsonCtx(r.Context(), w, resp)
		}
	}
}
