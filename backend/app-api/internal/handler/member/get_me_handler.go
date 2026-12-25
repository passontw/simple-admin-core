// Code scaffolded by goctl. Safe to edit.
// goctl 1.11.0

package member

import (
	"net/http"

	"github.com/suyuan32/simple-admin-core/app-api/internal/logic/member"
	"github.com/suyuan32/simple-admin-core/app-api/internal/svc"
	"github.com/zeromicro/go-zero/rest/httpx"
)

func GetMeHandler(svcCtx *svc.ServiceContext) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		l := member.NewGetMeLogic(r.Context(), svcCtx)
		resp, err := l.GetMe()
		if err != nil {
			err = svcCtx.Trans.TransError(r.Context(), err)
			httpx.ErrorCtx(r.Context(), w, err)
		} else {
			httpx.OkJsonCtx(r.Context(), w, resp)
		}
	}
}
