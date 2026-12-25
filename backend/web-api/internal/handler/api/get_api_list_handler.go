package api

import (
	"net/http"

	"github.com/zeromicro/go-zero/rest/httpx"

	apilogic "github.com/suyuan32/simple-admin-core/web-api/internal/logic/api"
	"github.com/suyuan32/simple-admin-core/web-api/internal/svc"
)

func GetApiListHandler(svcCtx *svc.ServiceContext) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		l := apilogic.NewGetApiListLogic(r.Context(), svcCtx)
		resp, err := l.GetApiList()
		if err != nil {
			err = svcCtx.Trans.TransError(r.Context(), err)
			httpx.ErrorCtx(r.Context(), w, err)
		} else {
			httpx.OkJsonCtx(r.Context(), w, resp)
		}
	}
}
