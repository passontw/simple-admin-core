// Code scaffolded by goctl. Safe to edit.
// goctl 1.11.0

package system

import (
	"net/http"

	"github.com/suyuan32/simple-admin-core/app-api/internal/logic/system"
	"github.com/suyuan32/simple-admin-core/app-api/internal/svc"
	"github.com/zeromicro/go-zero/rest/httpx"
)

func GetVersionHandler(svcCtx *svc.ServiceContext) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		l := system.NewGetVersionLogic(r.Context(), svcCtx)
		resp, err := l.GetVersion()
		if err != nil {
			httpx.ErrorCtx(r.Context(), w, err)
		} else {
			httpx.OkJsonCtx(r.Context(), w, resp)
		}
	}
}
