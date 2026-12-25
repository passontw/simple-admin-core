// Code scaffolded by goctl. Safe to edit.
// goctl 1.11.0

package auth

import (
	"net/http"

	"github.com/suyuan32/simple-admin-core/app-api/internal/logic/auth"
	"github.com/suyuan32/simple-admin-core/app-api/internal/svc"
	"github.com/suyuan32/simple-admin-core/app-api/internal/types"
	"github.com/zeromicro/go-zero/rest/httpx"
)

func LoginHandler(svcCtx *svc.ServiceContext) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req types.AppLoginReq
		if err := httpx.Parse(r, &req, true); err != nil {
			httpx.ErrorCtx(r.Context(), w, err)
			return
		}

		l := auth.NewLoginLogic(r.Context(), svcCtx)
		resp, err := l.Login(&req)
		if err != nil {
			err = svcCtx.Trans.TransError(r.Context(), err)
			httpx.ErrorCtx(r.Context(), w, err)
		} else {
			httpx.OkJsonCtx(r.Context(), w, resp)
		}
	}
}
