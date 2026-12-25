package middleware

import (
	"context"
	"net/http"

	"github.com/suyuan32/simple-admin-common/utils/jwt"
	"github.com/zeromicro/go-zero/core/errorx"
	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/rest/httpx"

	"github.com/suyuan32/simple-admin-core/app-api/internal/blacklist"
	"github.com/suyuan32/simple-admin-core/app-api/internal/role"
)

type tokenCtxKey struct{}
type tokenExpCtxKey struct{}

// TokenExpFromCtx 取得 TokenGuard 放入 context 的 token exp 宣告，供計算黑名單 TTL。
func TokenExpFromCtx(ctx context.Context) any {
	return ctx.Value(tokenExpCtxKey{})
}

// TokenFromCtx 取得 TokenGuard 放入 context 的原始 token（不含 Bearer 前綴）。
func TokenFromCtx(ctx context.Context) (string, bool) {
	token, ok := ctx.Value(tokenCtxKey{}).(string)
	return token, ok && token != ""
}

// TokenGuardMiddleware 在 JWT 驗證之後檢查 token 是否已登出，並確認 token 屬於會員角色。
type TokenGuardMiddleware struct {
	store blacklist.Store
}

// NewTokenGuardMiddleware 建立 TokenGuardMiddleware。
func NewTokenGuardMiddleware(store blacklist.Store) *TokenGuardMiddleware {
	return &TokenGuardMiddleware{store: store}
}

func (m *TokenGuardMiddleware) Handle(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		token := jwt.StripBearerPrefixFromToken(r.Header.Get("Authorization"))

		// 與 web-api 共用簽章密鑰，因此要拒絕非會員角色（例如管理員）簽發的 token
		roleClaim, _ := r.Context().Value("roleId").(string)
		if token == "" || !role.ClaimHasMember(roleClaim) {
			httpx.ErrorCtx(r.Context(), w, errorx.NewApiErrorWithoutMsg(http.StatusUnauthorized))
			return
		}

		revoked, err := m.store.IsRevoked(r.Context(), token)
		if err != nil {
			logx.WithContext(r.Context()).Errorw("redis error in token blacklist", logx.Field("detail", err.Error()))
			httpx.ErrorCtx(r.Context(), w, errorx.NewApiError(http.StatusInternalServerError, err.Error()))
			return
		}
		if revoked {
			// 不記錄 Authorization，避免 JWT 寫入日誌
			logx.WithContext(r.Context()).Errorw("token in blacklist", logx.Field("userId", r.Context().Value("userId")),
				logx.Field("path", r.URL.Path), logx.Field("method", r.Method))
			httpx.ErrorCtx(r.Context(), w, errorx.NewApiErrorWithoutMsg(http.StatusUnauthorized))
			return
		}

		ctx := context.WithValue(r.Context(), tokenCtxKey{}, token)
		ctx = context.WithValue(ctx, tokenExpCtxKey{}, blacklist.ExpFromToken(token))
		next(w, r.WithContext(ctx))
	}
}
