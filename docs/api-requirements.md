# 頁面 API 需求

依據設計稿的頁面比對目前後端。行號以記錄當下的工作區（含未提交的後端改動）為準。前端目前使用 mock，尚未串接後端。

## 總表

彙整自以下各節，詳細依據與位置見各節。

### 端點清單

| # | API | 後端 | 使用頁面 | Request / Response |
|---|-----|------|----------|--------------------|
| 1 | `GET /captcha` | 有 | 登入、註冊 | 足夠 |
| 2 | `POST /captcha/sms` | 有 | 登入、註冊、忘記密碼 | 足夠 |
| 3 | `POST /captcha/email` | 有 | 登入、註冊、忘記密碼 | 足夠 |
| 4 | `POST /user/login` | 有 | 登入 | 缺：企業名稱 |
| 5 | `POST /user/login_by_sms` | 有 | 登入 | 缺：企業名稱 |
| 6 | `POST /user/login_by_email` | 有 | 登入 | 缺：企業名稱 |
| 7 | `POST /user/register` | 有 | 註冊 | 缺：企業名稱 |
| 8 | `POST /user/register_by_sms` | 有 | 註冊 | 缺：企業名稱、電子信箱 |
| 9 | `POST /user/register_by_email` | 有 | 註冊 | 缺：企業名稱 |
| 10 | `POST /user/reset_password_by_sms` | 有 | 忘記密碼 | 足夠 |
| 11 | `POST /user/reset_password_by_email` | 有 | 忘記密碼 | 足夠 |
| 12 | `POST /oauth/login` | 有 | 登入 | 缺：企業名稱 |
| 13 | `GET /oauth/login/callback` | 有 | 登入 | 各節未列欄位比對 |
| 14 | `GET /user/info` | 有 | 登入、版面框架、控制台、用戶管理、個人資訊、未開通的功能 | 缺：企業名稱、`features` |
| 15 | `GET /user/logout` | 有 | 版面框架、租戶管理 | 足夠 |
| 16 | `GET /menu/role/list` | 有 | 版面框架 | 足夠 |
| 17 | `GET /menu/list` | 有 | 菜單管理、角色管理、租戶套餐管理 | 足夠 |
| 18 | `POST /menu/create` | 有 | 菜單管理 | 足夠 |
| 19 | `POST /menu/update` | 有 | 菜單管理 | 足夠 |
| 20 | `POST /menu/delete` | 有 | 菜單管理 | 缺：`ids`（批次刪除） |
| 21 | `POST /role/list` | 有 | 角色管理、用戶管理 | 缺：資料權限 |
| 22 | `POST /role/create` | 有 | 角色管理 | 缺：資料權限 |
| 23 | `POST /role/update` | 有 | 角色管理 | 缺：資料權限 |
| 24 | `POST /role/delete` | 有 | 角色管理 | 足夠 |
| 25 | `POST /authority/menu/role` | 有 | 角色管理 | 足夠 |
| 26 | `POST /authority/menu/create_or_update` | 有 | 角色管理 | 足夠 |
| 27 | `POST /authority/api/role` | 有 | 角色管理 | 足夠 |
| 28 | `POST /authority/api/create_or_update` | 有 | 角色管理 | 足夠 |
| 29 | `POST /api/list` | 有 | 角色管理、接口管理、租戶套餐管理 | 足夠 |
| 30 | `POST /api/create` | 有 | 接口管理 | 足夠 |
| 31 | `POST /api/update` | 有 | 接口管理 | 足夠 |
| 32 | `POST /api/delete` | 有 | 接口管理 | 足夠 |
| 33 | `POST /user/list` | 有 | 用戶管理 | 足夠 |
| 34 | `POST /user/create` | 有 | 用戶管理 | 足夠 |
| 35 | `POST /user/update` | 有 | 用戶管理 | 足夠 |
| 36 | `POST /user/delete` | 有 | 用戶管理 | 足夠 |
| 37 | `POST /token/logout` | 有 | 用戶管理 | 足夠 |
| 38 | `POST /department/list` | 有 | 用戶管理、部門管理 | 足夠 |
| 39 | `POST /department/create` | 有 | 部門管理 | 足夠 |
| 40 | `POST /department/update` | 有 | 部門管理 | 足夠 |
| 41 | `POST /department/delete` | 有 | 部門管理 | 足夠 |
| 42 | `POST /position/list` | 有 | 用戶管理、職位管理 | 足夠 |
| 43 | `POST /position/create` | 有 | 職位管理 | 足夠 |
| 44 | `POST /position/update` | 有 | 職位管理 | 足夠 |
| 45 | `POST /position/delete` | 有 | 職位管理 | 足夠 |
| 46 | `POST /dictionary/list` | 有 | 字典管理 | 足夠 |
| 47 | `POST /dictionary/create` | 有 | 字典管理 | 足夠 |
| 48 | `POST /dictionary/update` | 有 | 字典管理 | 足夠 |
| 49 | `POST /dictionary/delete` | 有 | 字典管理 | 足夠 |
| 50 | `POST /dictionary` | 有 | 鍵值管理 | 足夠 |
| 51 | `POST /dictionary_detail/list` | 有 | 鍵值管理 | 足夠 |
| 52 | `POST /dictionary_detail/create` | 有 | 鍵值管理 | 足夠 |
| 53 | `POST /dictionary_detail/update` | 有 | 鍵值管理 | 足夠 |
| 54 | `POST /dictionary_detail/delete` | 有 | 鍵值管理 | 足夠 |
| 55 | `POST /oauth_provider/list` | 有 | 第三方登入管理 | 足夠 |
| 56 | `POST /oauth_provider/create` | 有 | 第三方登入管理 | 足夠 |
| 57 | `POST /oauth_provider/update` | 有 | 第三方登入管理 | 足夠 |
| 58 | `POST /oauth_provider/delete` | 有 | 第三方登入管理 | 足夠 |
| 59 | `POST /token/list` | 有 | 令牌管理 | 足夠 |
| 60 | `POST /token/update` | 有 | 令牌管理 | 足夠 |
| 61 | `POST /token/delete` | 有 | 令牌管理 | 足夠 |
| 62 | `GET /user/profile` | 有 | 個人資訊 | 足夠 |
| 63 | `POST /user/profile` | 有 | 個人資訊 | 足夠 |
| 64 | `POST /user/change_password` | 有 | 個人資訊 | 足夠 |
| 65 | `GET /user/access_token` | 有 | 個人資訊 | 足夠 |
| 66 | `POST /tenant/list` | 無 | 租戶管理 | 無端點 |
| 67 | `POST /tenant/create` | 無 | 租戶管理 | 無端點 |
| 68 | `POST /tenant/update` | 無 | 租戶管理 | 無端點 |
| 69 | `POST /tenant/delete` | 無 | 租戶管理 | 無端點 |
| 70 | `POST /tenant/reauthorize/admin` | 無 | 租戶管理 | 無端點 |
| 71 | `POST /plan/list` | 無 | 租戶管理、租戶套餐管理 | 無端點 |
| 72 | `POST /plan/create` | 無 | 租戶套餐管理 | 無端點 |
| 73 | `POST /plan/update` | 無 | 租戶套餐管理 | 無端點 |
| 74 | `POST /plan/delete` | 無 | 租戶套餐管理 | 無端點 |
| 75 | `POST /authority/menu/plan` | 無 | 租戶套餐管理 | 無端點 |
| 76 | `POST /authority/menu/plan/create_or_update` | 無 | 租戶套餐管理 | 無端點 |
| 77 | `POST /authority/api/plan` | 無 | 租戶套餐管理 | 無端點 |
| 78 | `POST /authority/api/plan/create_or_update` | 無 | 租戶套餐管理 | 無端點 |
| 79 | 未定義路徑：取得租戶管理員權杖 | 無 | 租戶管理 | 無端點 |
| 80 | 未定義路徑：驗證登入密碼（鎖定畫面解鎖） | 無 | 版面框架 | 無端點 |
| 81 | 未定義路徑：取得系統版本 | 無 | 控制台 | 無端點 |
| 82 | 未定義路徑：上傳頭像 | 無 | 用戶管理、個人資訊 | 無端點 |

### 需要新增的端點

租戶與套餐的路徑為各節的建議路徑；未定義路徑者各節只記錄缺少的功能。

| API | 使用頁面 |
|-----|----------|
| `POST /tenant/list` | 租戶管理 |
| `POST /tenant/create` | 租戶管理 |
| `POST /tenant/update` | 租戶管理 |
| `POST /tenant/delete` | 租戶管理 |
| `POST /tenant/reauthorize/admin` | 租戶管理 |
| `POST /plan/list` | 租戶管理、租戶套餐管理 |
| `POST /plan/create` | 租戶套餐管理 |
| `POST /plan/update` | 租戶套餐管理 |
| `POST /plan/delete` | 租戶套餐管理 |
| `POST /authority/menu/plan` | 租戶套餐管理 |
| `POST /authority/menu/plan/create_or_update` | 租戶套餐管理 |
| `POST /authority/api/plan` | 租戶套餐管理 |
| `POST /authority/api/plan/create_or_update` | 租戶套餐管理 |
| 未定義路徑：取得租戶管理員權杖 | 租戶管理 |
| 未定義路徑：驗證登入密碼（鎖定畫面解鎖） | 版面框架 |
| 未定義路徑：取得系統版本 | 控制台 |
| 未定義路徑：上傳頭像 | 用戶管理、個人資訊 |

### Request / Response 不足的端點

| API | 缺少 |
|-----|------|
| `POST /user/login` | 企業名稱 |
| `POST /user/login_by_sms` | 企業名稱 |
| `POST /user/login_by_email` | 企業名稱 |
| `POST /user/register` | 企業名稱 |
| `POST /user/register_by_sms` | 企業名稱、電子信箱 |
| `POST /user/register_by_email` | 企業名稱 |
| `POST /oauth/login` | 企業名稱 |
| `GET /user/info` | 企業名稱、`features` |
| `POST /menu/delete` | `ids`（批次刪除） |
| `POST /role/list` | 資料權限 |
| `POST /role/create` | 資料權限 |
| `POST /role/update` | 資料權限 |

### 串接前需處理的後端行為

欄位長度與格式限制、排序方向、大小寫比對、`trans` 顯示等前端配合事項見各節「不足事項」。

比照設計稿，編輯對話框與個人資訊的部分欄位開啟時為空白；空白且未填寫的欄位不放進更新請求，更新端點需支援省略欄位。

| 類別 | 項目 | 頁面 |
|------|------|------|
| 安全性 | 依帳號查詢使用者不帶租戶條件 | 共通 |
| 安全性 | OAuth 依手機或信箱對應帳號，不帶租戶條件 | 登入 |
| 安全性 | 以手機或信箱查找重設密碼的使用者，不帶租戶條件 | 忘記密碼 |
| 安全性 | 重設密碼的 `password`、`captcha` 沒有必填與長度驗證 | 忘記密碼 |
| 安全性 | 密碼複雜度只在前端檢查 | 註冊 |
| 安全性 | 修改密碼的新密碼在 `.api` 沒有最短長度 | 個人資訊 |
| 安全性 | 接口更新與刪除不異動 Casbin 規則 | 接口管理 |
| 安全性 | 停用但公開的字典，在建立快取的那次公開讀取仍回傳資料 | 字典管理 |
| 安全性 | 清單與單筆回應包含 `clientSecret` 明文 | 第三方登入管理 |
| 安全性 | 清單與單筆回應包含完整 Token 原文 | 令牌管理 |
| 安全性 | 刪除令牌未寫入 Redis 黑名單，已簽發的 Token 到期前仍可使用 | 令牌管理 |
| 資料錯誤 | 註冊建立的使用者未指定租戶 | 註冊 |
| 資料錯誤 | 手機與信箱的唯一性檢查跨全部租戶 | 註冊 |
| 資料錯誤 | `name`、`component`、`path` 與既有菜單相同時，新增回成功但不建立資料 | 菜單管理 |
| 資料錯誤 | 角色改為停用時清除該角色全部接口權限 | 角色管理 |
| 資料錯誤 | 新增用戶不寫入 `status`，選「停用」不生效 | 用戶管理 |
| 資料錯誤 | `expiredAt` 傳空值不清除原到期時間 | 用戶管理 |
| 資料錯誤 | 未設定到期時間的用戶，清單回傳負數而非空值 | 用戶管理 |
| 資料錯誤 | `positionId` 查詢條件在 API 層未轉給 RPC | 用戶管理 |
| 資料錯誤 | 刪除端點未阻擋刪除自己 | 用戶管理 |
| 資料錯誤 | 部門編輯未阻擋把上級設為自己或下層部門 | 部門管理 |
| 資料錯誤 | `path` 與 `method` 重複時，新增回成功但不建立也不更新 | 接口管理 |
| 資料錯誤 | 更新字典只清新名稱的公開狀態快取，不清鍵值快取；刪除不清任何快取 | 字典管理 |
| 資料錯誤 | 同一字典內的 `key` 沒有唯一限制 | 鍵值管理 |
| 資料錯誤 | 刪除鍵值只清 `ids[0]` 所屬字典的快取 | 鍵值管理 |
| 資料錯誤 | 登入設定快取：改名後舊名稱仍在，刪除不清除 | 第三方登入管理 |
| 資料錯誤 | `userInfoURL` 快取更新與刪除都不清除，修改 `infoUrl` 需重啟 RPC | 第三方登入管理 |
| 資料錯誤 | 個人資訊更新不檢查手機與信箱是否重複 | 個人資訊 |
| 資料錯誤 | 存取令牌寫入令牌紀錄失敗時未回報錯誤 | 個人資訊 |
| 其他 | 設定 `McmsRpc.Enabled: false`，簡訊與信箱驗證碼端點回 `captcha.mcmsNotEnabled` | 共通 |
| 其他 | 設定 `LoginVerify: captcha`，手機與信箱登入被拒 | 登入 |
| 其他 | 設定 `RegisterVerify: disable`，三個註冊端點被拒 | 註冊 |
| 其他 | 設定 `ResetVerify: email`，手機重設被拒 | 忘記密碼 |
| 其他 | OAuth callback 以 JSON 回傳 token，未導回前端頁面 | 登入 |
| 其他 | `/user/logout` 封鎖該使用者全部權杖，不只目前工作階段 | 版面框架 |
| 其他 | 修改密碼後封鎖全部權杖，含目前工作階段 | 個人資訊 |
| 其他 | 更新用戶只要帶 `password`、`roleIds`、`positionId` 或非啟用的 `status` 就封鎖該用戶全部令牌 | 用戶管理 |
| 其他 | 個人資訊相關端點經 Casbin 授權，未授權的角色回 403 | 個人資訊 |
| 其他 | 角色名稱查詢比對多語言鍵，翻譯後名稱查不到內建角色 | 角色管理 |
| 其他 | `ApiAuthorityInfo` 的驗證標籤寫成 `validate="..."` | 角色管理 |
| 其他 | `group` 只有 `pageSize` 大於 1000 時回傳翻譯值 | 角色管理、接口管理 |
| 其他 | 部門新增與編輯未帶 `parentId` 時解參考空指標 | 部門管理 |
| 其他 | 菜單更新未帶 `parentId` 時解參考空指標 | 菜單管理 |
| 其他 | 部門清單未依 `sort` 排序 | 部門管理 |
| 其他 | 職位清單未依 `sort` 排序 | 職位管理 |
| 其他 | 接口 `path`、`description`、`group` 於 `.api` 選填但資料庫必填 | 接口管理 |
| 其他 | 字典顯示名稱、名稱於 `.api` 選填但資料庫必填 | 字典管理 |
| 其他 | 鍵值顯示名稱、鍵、值於 `.api` 選填但資料庫必填 | 鍵值管理 |
| 其他 | 第三方登入欄位於 `.api` 全部選填但資料庫必填 | 第三方登入管理 |
| 其他 | 鍵值新增與更新直接取 `dictionaryId` 的值，串接需一併帶入 | 鍵值管理 |
| 其他 | 鍵值刪除的 `ids` 為空陣列時沒有防護 | 鍵值管理 |
| 其他 | 第三方登入更新未帶 `id` 或 `name` 時解參考空指標 | 第三方登入管理 |
| 其他 | 令牌更新未帶 `status` 或 `id` 時解參考空指標 | 令牌管理 |
| 其他 | 令牌查詢找不到使用者回 404 而非空清單 | 令牌管理 |
| 其他 | 令牌查詢只取第一個符合的使用者 | 令牌管理 |

### 數量

| 項目 | 數量 |
|------|------|
| 端點總數 | 82 |
| 後端已有 | 65 |
| 已有且欄位足夠 | 52 |
| 已有但欄位不足 | 12 |
| 已有、各節未列欄位比對 | 1 |
| 需新增 | 17 |
| 需新增：有建議路徑 | 13 |
| 需新增：未定義路徑 | 4 |
| 後端行為：安全性 | 11 |
| 後端行為：資料錯誤 | 18 |
| 後端行為：其他 | 25 |
| 後端行為合計 | 54 |

## 共通

- 路由定義：`api/desc/core/user.api`、`api/desc/core/captcha.api`、`api/desc/core/oauth_provider.api`；註冊於 `api/internal/handler/routes.go:95-134`（帳號相關）、`:246-268`（驗證碼）、`:371-376`（OAuth）。
- 登入、註冊、重設密碼的 Request 都沒有企業名稱或租戶欄位（`api/internal/types/types.go:209`、`:223`、`:235`、`:308`、`:320`、`:328`、`:362`、`:369`）。
- 使用者資料有 `tenant_id`，帳號唯一鍵為 `(tenant_id, username)`（`rpc/ent/schema/user.go:56`、`:70`），但依帳號查詢不帶租戶條件（`rpc/internal/logic/user/get_user_by_username_logic.go:32`）。
- `McmsRpc.Enabled: false`（`api/etc/core.yaml:89` 起），簡訊與信箱驗證碼端點會回 `captcha.mcmsNotEnabled`。

## 登入

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 圖形驗證碼 | `GET /captcha` | 有 | `api/desc/core/captcha.api:46`、`api/internal/logic/captcha/get_captcha_logic.go:29` |
| 帳號密碼登入 | `POST /user/login` | 有 | `api/desc/core/user.api:327`、`api/internal/logic/publicuser/login_logic.go:39` |
| 手機號碼登入 | `POST /user/login_by_sms` | 有 | `api/desc/core/user.api:335`、`api/internal/logic/publicuser/login_by_sms_logic.go:36` |
| 電子信箱登入 | `POST /user/login_by_email` | 有 | `api/desc/core/user.api:331`、`api/internal/logic/publicuser/login_by_email_logic.go:36` |
| 取得簡訊驗證碼 | `POST /captcha/sms` | 有 | `api/internal/logic/captcha/get_sms_captcha_logic.go:34` |
| 取得信箱驗證碼 | `POST /captcha/email` | 有 | `api/internal/logic/captcha/get_email_captcha_logic.go:34` |
| 登入後取得使用者資訊 | `GET /user/info` | 有 | `api/desc/core/user.api:390-391` |
| GitHub、Google 登入 | `POST /oauth/login`、`GET /oauth/login/callback` | 有 | `api/desc/core/oauth_provider.api:117-122` |
| 記住帳號 | 無（僅前端保存） | 不需要 | |

### Request / Response

| API | 現有欄位 | 缺少 |
|-----|----------|------|
| `/user/login` | `username`、`password`、`captchaId`、`captcha`；回 `userId`、`token`、`expire` | 企業名稱 |
| `/user/login_by_sms` | `phoneNumber`、`captcha` | 企業名稱 |
| `/user/login_by_email` | `email`、`captcha` | 企業名稱 |
| `/captcha` | 回 `captchaId`、`imgPath` | 無 |
| `/captcha/sms` | `phoneNumber` | 無 |
| `/captcha/email` | `email` | 無 |
| `/user/info` | 回 `userId`、`username`、`nickname`、`avatar`、`homePath`、`desc`、`roleName`、`departmentName` | `features`（租戶後台的功能授權清單） |
| `/oauth/login` | `state`、`provider`；回 `URL` | 企業名稱 |

### 不足事項

- 前端沒有呼叫 `GET /captcha`，不會送 `captchaId`；畫面只顯示「圖形驗證碼」按鈕，不顯示圖片，由 mock 比對固定值。
- `LoginVerify: captcha`（`api/etc/core.yaml:47`），手機與信箱登入會回 `login.loginTypeForbidden`。
- OAuth callback 以 JSON 回傳 token，沒有導回前端頁面（`api/internal/logic/oauthprovider/oauth_callback_logic.go:35` 起）；前端按鈕目前只顯示提示訊息。
- OAuth 依手機或信箱對應帳號，不帶租戶條件（`rpc/internal/logic/oauthprovider/oauth_callback_logic.go:94-107`）。

## 註冊

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 帳號密碼註冊 | `POST /user/register` | 有 | `api/desc/core/user.api:339`、`api/internal/logic/publicuser/register_logic.go:31` |
| 手機號碼註冊 | `POST /user/register_by_sms` | 有 | `api/desc/core/user.api:347`、`api/internal/logic/publicuser/register_by_sms_logic.go:32` |
| 電子信箱註冊 | `POST /user/register_by_email` | 有 | `api/desc/core/user.api:343`、`api/internal/logic/publicuser/register_by_email_logic.go:32` |
| 圖形驗證碼 | `GET /captcha` | 有 | `api/internal/logic/captcha/get_captcha_logic.go:29` |
| 取得簡訊、信箱驗證碼 | `POST /captcha/sms`、`POST /captcha/email` | 有 | `api/desc/core/captcha.api:56-60` |

「確認密碼」只在前端比對。

### Request

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/user/register` | `username`、`password`、`captchaId`、`captcha`、`email` | 企業名稱 |
| `/user/register_by_sms` | `username`、`password`、`captcha`、`phoneNumber` | 企業名稱、電子信箱 |
| `/user/register_by_email` | `username`、`password`、`captcha`、`email` | 企業名稱 |

### 不足事項

- `RegisterVerify: disable`（`api/etc/core.yaml:46`），三個註冊端點都會回 `login.registerTypeForbidden`。
- 建立的使用者套用固定的預設角色、部門、職位（`api/etc/core.yaml:37-40`），未指定租戶。
- 密碼長度後端為 6 至 30 字元，畫面提示為 8 個以上並混合字母、數字與符號；該複雜度只在前端檢查。
- 手機與信箱的唯一性檢查跨全部租戶（`rpc/internal/logic/user/create_user_logic.go:35-56`）。
- 前端沒有呼叫 `GET /captcha`，帳號密碼模式不會送 `captchaId`。

## 忘記密碼

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 以手機重設 | `POST /user/reset_password_by_sms` | 有 | `api/desc/core/user.api:355`、`api/internal/logic/publicuser/reset_password_by_sms_logic.go:31` |
| 以信箱重設 | `POST /user/reset_password_by_email` | 有 | `api/desc/core/user.api:351`、`api/internal/logic/publicuser/reset_password_by_email_logic.go:31` |
| 取得驗證碼 | `POST /captcha/sms`、`POST /captcha/email` | 有 | `api/desc/core/captcha.api:56-60` |

### Request

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/user/reset_password_by_sms` | `phoneNumber`、`captcha`、`password` | 無 |
| `/user/reset_password_by_email` | `email`、`captcha`、`password` | 無 |

### 不足事項

- `ResetVerify: email`（`api/etc/core.yaml:48`），手機重設會回 `login.resetTypeForbidden`。
- `password` 與 `captcha` 沒有必填與長度驗證（`api/desc/core/user.api:292-303`）。
- 設計稿此頁沒有企業名稱欄位，Request 也沒有；以手機或信箱查找使用者時不帶租戶條件。

## 版面框架

側邊欄、頂欄、麵包屑、功能搜尋、偏好設定、語言、全螢幕、帳號選單、鎖定畫面。platform 與 tenant 共用。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 帳號選單與麵包屑的使用者資料 | `GET /user/info` | 有 | `api/desc/core/user.api:390-391`、`api/internal/logic/user/get_user_info_logic.go:29` |
| 側邊欄選單與功能搜尋清單 | `GET /menu/role/list` | 有（前端目前用固定清單） | `api/desc/core/menu.api:240`、`api/internal/logic/menu/get_menu_list_by_role_logic.go:30` |
| 登出、返回登入、清空快取並登出 | `GET /user/logout` | 有 | `api/desc/core/user.api:406-407`、`api/internal/logic/user/logout_logic.go:27` |
| 鎖定畫面解鎖（驗證登入密碼） | 無 | 無 | |
| 功能搜尋比對、主題、偏好設定、複製偏好設定、全螢幕 | 無（僅前端） | 不需要 | |
| 語言 | 無專用端點，以 `Accept-Language` 標頭傳給各 API | 有 | `api/internal/utils/errorresponse/router.go:52` |
| 文件 | 外部網址 `https://doc.ryansu.tech/zh` | 不需要 | |

### Request / Response

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/user/info` | 回 `userId`、`username`、`nickname`、`avatar`、`homePath`、`desc`、`roleName`、`departmentName` | 企業名稱（麵包屑與帳號選單）、`features`（租戶後台的選單與搜尋清單） |
| `/menu/role/list` | 回 `total`、`data`（`path`、`name`、`parentId`、`level`、`sort`、`menuType`、`meta.title`、`meta.hideMenu` 等） | 無 |
| `/user/logout` | 無參數 | 無 |

### 不足事項

- 沒有驗證目前密碼的端點，鎖定畫面無法解鎖。
- `GET /user/logout` 呼叫 `BlockUserAllToken`，封鎖該使用者的全部權杖，不只目前這個工作階段。
- 沒有租戶或套餐的 API 定義（`api/desc/core/` 沒有對應檔案），租戶後台的功能授權清單沒有來源。

## 控制台

platform 與 tenant 的控制台頁。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 系統版本 | 無 | 無 | |
| 快捷導航 | 無（前端固定清單；tenant 依 `features` 篩選） | 見上節 `/user/info` | |

### 不足事項

- 沒有提供系統版本的端點。
- tenant 快捷導航依賴的 `features` 未由 `/user/info` 回傳。

## 菜單管理

platform 的菜單管理頁。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 菜單樹清單、子菜單區塊、上級菜單選項 | `GET /menu/list` | 有 | `api/desc/core/menu.api:236`、`api/internal/logic/menu/get_menu_list_logic.go:30` |
| 新增菜單 | `POST /menu/create` | 有 | `api/desc/core/menu.api:224`、`api/internal/logic/menu/create_menu_logic.go:29` |
| 編輯菜單 | `POST /menu/update` | 有 | `api/desc/core/menu.api:228`、`api/internal/logic/menu/update_menu_logic.go:27` |
| 刪除單筆菜單 | `POST /menu/delete` | 有 | `api/desc/core/menu.api:232`、`api/internal/logic/menu/delete_menu_logic.go:27` |
| 批次刪除 | 無 | 無 | `/menu/delete` 只收單一 `id` |
| 分頁（只算根菜單）、展開收合 | 無（僅前端） | 不需要 | |

### Request / Response

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/menu/list` | 無參數；回 `total`、`data`（`id`、`createdAt`、`trans`、`parentId`、`title`、`serviceName`、`path`、`sort`、`disabled`、`hideMenu` 等表單全部欄位） | 無 |
| `/menu/create` | `menuType`、`name`、`title`、`parentId`、`icon`、`serviceName`、`path`、`component`、`redirect`、`frameSrc`、`realPath`、`permission`、`sort`、`dynamicLevel` 與各開關欄位 | 無 |
| `/menu/update` | 同上加 `id` | 無 |
| `/menu/delete` | `id` | `ids`（批次刪除） |

### 不足事項

- 沒有批次刪除菜單的端點。
- 根菜單的 `parentId` 在後端是 `1000000`（`rpc/internal/logic/menu/create_menu_logic.go:49`、`update_menu_logic.go:35`），前端 mock 使用 `0`，串接時需轉換。
- `title` 儲存的是多語言鍵（如 `route.dashboard`），翻譯後的名稱在 `trans`；清單與上級菜單選項需顯示 `trans`。
- `name`、`component`、`path` 三者與既有菜單相同時，新增會回成功但不建立資料（`rpc/internal/logic/menu/create_menu_logic.go:36-45`）。
- 編輯表單的上級菜單欄開啟時為空白，未重新選擇就不傳 `parentId`；`update_menu_logic.go:35` 直接取 `*in.ParentId`，未帶會解參考空指標，串接時需一併帶原值。
- `menuType` 為 `0`（目錄）時，新增會把 `component` 改為 `LAYOUT` 並清空 `redirect`、`frameSrc`（`api/internal/logic/menu/create_menu_logic.go:30-34`）。
- 仍有子菜單時刪除會回 `menu.deleteChildrenDesc`（`rpc/internal/logic/menu/delete_menu_logic.go:34-43`）。

## 角色管理

platform 與 tenant 的角色管理頁。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 清單、名稱查詢、分頁 | `POST /role/list` | 有 | `api/desc/core/role.api:81`、`api/internal/logic/role/get_role_list_logic.go:29` |
| 新增角色 | `POST /role/create` | 有 | `api/desc/core/role.api:69`、`api/internal/logic/role/create_role_logic.go:27` |
| 編輯角色、狀態開關 | `POST /role/update` | 有 | `api/desc/core/role.api:73`、`api/internal/logic/role/update_role_logic.go:29` |
| 刪除、批次刪除 | `POST /role/delete` | 有 | `api/desc/core/role.api:77`、`api/internal/logic/role/delete_role_logic.go:27` |
| 菜單權限：菜單樹 | `GET /menu/list` | 有 | `api/desc/core/menu.api:236` |
| 菜單權限：讀取勾選 | `POST /authority/menu/role` | 有 | `api/desc/core/authority.api:89`、`api/internal/logic/authority/get_menu_authority_logic.go:29` |
| 菜單權限：儲存 | `POST /authority/menu/create_or_update` | 有 | `api/desc/core/authority.api:85`、`api/internal/logic/authority/create_or_update_menu_authority_logic.go:27` |
| 接口權限：接口清單 | `POST /api/list` | 有 | `api/desc/core/api.api:109`、`api/internal/logic/api/get_api_list_logic.go:29` |
| 接口權限：讀取勾選 | `POST /authority/api/role` | 有 | `api/desc/core/authority.api:81`、`api/internal/logic/authority/get_api_authority_logic.go:31` |
| 接口權限：儲存 | `POST /authority/api/create_or_update` | 有 | `api/desc/core/authority.api:77`、`api/internal/logic/authority/create_or_update_api_authority_logic.go:31` |

### Request / Response

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/role/list` | `page`、`pageSize`、`name`；回 `total`、`data`（`id`、`createdAt`、`trans`、`name`、`code`、`status`、`remark`、`sort`） | 資料權限 |
| `/role/create`、`/role/update` | `id`、`name`、`code`、`remark`、`sort`、`status` | 資料權限 |
| `/role/delete` | `ids` | 無 |
| `/authority/menu/role` | `id`；回 `roleId`、`menuIds` | 無 |
| `/authority/menu/create_or_update` | `roleId`、`menuIds` | 無 |
| `/api/list` | `page`、`pageSize`；回 `path`、`method`、`description`、`trans`、`group`、`serviceName` | 無 |
| `/authority/api/role` | `id`；回 `data.total`、`data.data[]`（`path`、`method`） | 無 |
| `/authority/api/create_or_update` | `roleId`、`data`（`path`、`method`） | 無 |

### 不足事項

- `RoleInfo` 沒有資料權限欄位（`api/desc/core/role.api:5-25`）。
- 內建角色的 `name` 是多語言鍵（`role.admin`、`role.stuff`，`rpc/internal/logic/base/init_database_logic.go:169-183`），畫面需顯示 `trans`；名稱查詢比對的是 `name` 欄位（`rpc/internal/logic/role/get_role_list_logic.go:35-37`），輸入翻譯後的名稱查不到內建角色。
- 狀態改為停用（`status = 2`）時會清除該角色的全部接口權限（`api/internal/logic/role/update_role_logic.go:43-67`）。
- 仍有使用者的角色無法刪除，回 `role.userExists`（`rpc/internal/logic/role/delete_role_logic.go:35-42`）。
- 接口清單必須帶 `page`、`pageSize`；`pageSize` 大於 1000 時 `group` 才會翻譯（`api/internal/logic/api/get_api_list_logic.go:51`），接口名稱需顯示 `trans`。
- `ApiAuthorityInfo` 的驗證標籤寫成 `validate="..."`（`api/desc/core/authority.api:17`、`:20`）。

## 用戶管理

platform 與 tenant 的用戶管理頁。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 清單、查詢、分頁 | `POST /user/list` | 有 | `api/desc/core/user.api:379`、`api/internal/logic/user/get_user_list_logic.go:29` |
| 新增用戶 | `POST /user/create` | 有 | `api/desc/core/user.api:367`、`api/internal/logic/user/create_user_logic.go:29` |
| 編輯用戶、狀態開關 | `POST /user/update` | 有 | `api/desc/core/user.api:371`、`api/internal/logic/user/update_user_logic.go:27` |
| 刪除、批次刪除 | `POST /user/delete` | 有 | `api/desc/core/user.api:375`、`api/internal/logic/user/delete_user_logic.go:27` |
| 強制登出 | `POST /token/logout` | 有 | `api/desc/core/token.api:98`、`api/internal/logic/token/logout_logic.go:27` |
| 角色下拉選單 | `POST /role/list` | 有 | `api/desc/core/role.api:81` |
| 所屬部門面板與下拉選單 | `POST /department/list` | 有 | `api/desc/core/department.api:99` |
| 職位下拉選單 | `POST /position/list` | 有 | `api/desc/core/position.api:87` |
| 上傳頭像 | 無 | 無 | `api/desc/` 沒有上傳端點 |

### Request / Response

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/user/list` | `page`、`pageSize`、`username`、`nickname`、`mobile`、`email`、`roleIds`、`departmentId`、`positionId`、`description`、`expiredAt`；回 `total`、`data`（`id`、`createdAt`、`avatar`、`username`、`nickname`、`description`、`homePath`、`mobile`、`email`、`roleIds`、`departmentId`、`positionId`、`status`、`expiredAt`） | 無 |
| `/user/create`、`/user/update` | `id`、`avatar`、`username`、`nickname`、`description`、`homePath`、`mobile`、`email`、`password`、`roleIds`、`departmentId`、`positionId`、`expiredAt`、`status` | 無 |
| `/user/delete` | `ids` | 無 |
| `/token/logout` | `id`（用戶 UUID） | 無 |

### 不足事項

- 沒有頭像上傳端點。前端以 data URL 帶入 `avatar`，後端限制 300 字元（`api/desc/core/user.api:35-36`）。
- 新增用戶不寫入 `status`（`rpc/internal/logic/user/create_user_logic.go:57-70`），表單選「停用」不會生效。
- 只要 `password` 欄位有傳值就會改密碼（`rpc/internal/logic/user/update_user_logic.go:54-56`）；密碼留空時串接端不可傳該欄位。
- 更新時只要帶了 `password`、`roleIds`、`positionId` 或非啟用的 `status` 就會封鎖該用戶全部令牌（`rpc/internal/logic/user/update_user_logic.go:76-81`）；前端編輯時角色與職位欄開啟時為空白，只有重新選擇才傳 `roleIds`、`positionId`。角色與職位是單選，重新選擇會以一筆取代原有的全部值。角色（platform 含職位）為必填，只有一個值的用戶每次編輯都會傳 `roleIds`；原有多個值的欄位可留空，留空不傳、保留原值。
- 前端編輯時過期時間欄為空白，未填就不傳 `expiredAt`，無法清除原到期時間。
- `expiredAt` 傳空值不會清除原到期時間（`update_user_logic.go:52` 使用 `SetNotNil`）；未設定到期時間的用戶，清單回傳的是零值時間換算的負數而非空值（`rpc/internal/logic/user/get_user_list_logic.go:94`）。
- 新增時 `mobile`、`email` 只要有傳值就做唯一性檢查（`create_user_logic.go:35-56`）；未填時串接端不可傳空字串。
- `nickname` 在同一租戶內不可重複（`rpc/ent/schema/user.go:71`）。
- 新增用戶時後端要求 `password` 必填且至少 6 字元（`api/internal/logic/user/create_user_logic.go:30-32`、`api/desc/core/user.api:18`）；畫面的密碼欄為選填、不檢查長度。
- 查詢條件格式：`username` 只收英數、`nickname` 只收英數且最多 10 字、`email` 必須是完整信箱且為完全比對、`mobile` 只收數字且為完全比對（`api/desc/core/user.api:69-78`、`rpc/internal/logic/user/get_user_list_logic.go:36-47`）；畫面的輸入框可輸入部分字串。
- 查詢的角色是單選，`roleIds` 需轉為陣列。
- `departmentId` 只比對該部門，不含下層部門（`rpc/internal/logic/user/get_user_list_logic.go:57-59`）。
- `positionId` 查詢條件在 API 層沒有轉給 RPC（`api/internal/logic/user/get_user_list_logic.go:30-40`）；畫面目前未使用。
- `/role/list`、`/department/list`、`/position/list` 都必須帶 `page`、`pageSize`，沒有不分頁的選項端點。
- 刪除端點未阻擋刪除自己（`rpc/internal/logic/user/delete_user_logic.go:33-38`）。
- tenant 後台的「套餐未開通職位管理時，職位可留空」需要套餐功能清單，`/user/info` 沒有 `features`（見「登入」）。

## 部門管理

platform 與 tenant 的部門管理頁。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 清單、名稱與負責人查詢、分頁、上級部門選項 | `POST /department/list` | 有 | `api/desc/core/department.api:99`、`rpc/internal/logic/department/get_department_list_logic.go` |
| 新增部門 | `POST /department/create` | 有 | `api/desc/core/department.api:87`、`rpc/internal/logic/department/create_department_logic.go` |
| 編輯部門、狀態開關 | `POST /department/update` | 有 | `api/desc/core/department.api:91`、`rpc/internal/logic/department/update_department_logic.go` |
| 刪除、批次刪除 | `POST /department/delete` | 有 | `api/desc/core/department.api:95`、`rpc/internal/logic/department/delete_department_logic.go` |

### Request / Response

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/department/list` | `page`、`pageSize`、`name`、`leader`、`status`；回 `total`、`data`（`id`、`createdAt`、`name`、`leader`、`phone`、`email`、`remark`、`sort`、`status`、`parentId`、`ancestors`） | 無 |
| `/department/create`、`/department/update` | `id`、`name`、`parentId`、`leader`、`phone`、`email`、`sort`、`remark`、`status` | 無 |
| `/department/delete` | `ids` | 無 |

### 不足事項

- 新增與編輯會以 `parentId` 查詢上層清單且直接取值（`rpc/internal/utils/dbfunc/department.go:32`）；未帶 `parentId` 時會解參考空指標。狀態開關只送 `id`、`status`，串接時需一併帶 `parentId`。
- 編輯未阻擋把上級部門設為自己或下層部門（`update_department_logic.go:33-50`）；前端只排除自己。
- 仍有下層部門或使用者時無法刪除（`delete_department_logic.go:35-53`）。
- 清單查詢未帶排序條件（`get_department_list_logic.go:42`），實際依 id 遞減排序（`rpc/ent/pagination.go:240-241`），未依 `sort` 欄位。

## 職位管理

platform 與 tenant 的職位管理頁。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 清單、名稱／代碼／備註查詢、分頁 | `POST /position/list` | 有 | `api/desc/core/position.api:87`、`rpc/internal/logic/position/get_position_list_logic.go` |
| 新增職位 | `POST /position/create` | 有 | `api/desc/core/position.api:75`、`rpc/internal/logic/position/create_position_logic.go` |
| 編輯職位、狀態開關 | `POST /position/update` | 有 | `api/desc/core/position.api:79`、`rpc/internal/logic/position/update_position_logic.go` |
| 刪除、批次刪除 | `POST /position/delete` | 有 | `api/desc/core/position.api:83`、`rpc/internal/logic/position/delete_position_logic.go` |

### Request / Response

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/position/list` | `page`、`pageSize`、`name`、`code`、`remark`；回 `total`、`data`（`id`、`createdAt`、`name`、`code`、`remark`、`sort`、`status`） | 無 |
| `/position/create`、`/position/update` | `id`、`name`、`code`、`remark`、`sort`、`status` | 無 |
| `/position/delete` | `ids` | 無 |

### 不足事項

- 仍有使用者的職位無法刪除，回 `position.userExistError`（`delete_position_logic.go:34-41`）。
- 職位代碼在同一租戶內不可重複（`rpc/ent/schema/position.go:44-46`）。
- 清單查詢未帶排序條件（`get_position_list_logic.go:43`），實際依 id 遞減排序（`rpc/ent/pagination.go:726-727`），未依 `sort` 欄位。

## 接口管理

platform 的接口管理頁。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 清單、路徑／所屬服務／分組／描述／方法查詢、分頁 | `POST /api/list` | 有 | `api/desc/core/api.api:108`、`rpc/internal/logic/api/get_api_list_logic.go:50` |
| 新增接口 | `POST /api/create` | 有 | `api/desc/core/api.api:96`、`rpc/internal/logic/api/create_api_logic.go` |
| 編輯接口 | `POST /api/update` | 有 | `api/desc/core/api.api:100`、`rpc/internal/logic/api/update_api_logic.go` |
| 刪除、批次刪除 | `POST /api/delete` | 有 | `api/desc/core/api.api:104`、`rpc/internal/logic/api/delete_api_logic.go` |

### Request / Response

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/api/list` | `page`、`pageSize`、`path`、`description`、`group`、`method`、`isRequired`、`serviceName`；回 `total`、`data`（`id`、`createdAt`、`trans`、`path`、`description`、`group`、`method`、`isRequired`、`serviceName`） | 無 |
| `/api/create`、`/api/update` | `id`、`path`、`description`、`group`、`method`、`isRequired`、`serviceName` | 無 |
| `/api/delete` | `ids` | 無 |

### 不足事項

- `path`、`description`、`group` 在 `.api` 定義為選填，但新增時資料庫必填，漏傳回 400（`rpc/ent/schema/api.go:19-24`、`rpc/ent/api_create.go:199-205`）；更新時為選填。`serviceName` 畫面必填，後端選填且預設 `Other`（`rpc/ent/schema/api.go:25-27`）。
- 後端長度與格式限制：`path` 1 至 80、`description` 最多 100、`group` 1 至 80、`method` 大寫 3 至 7 字元、`serviceName` 無限制；畫面沒有長度限制。查詢的 `path` 最多 200、`method` 規則同新增（`api/desc/core/api.api:61-76`）。
- 查詢欄位留空時串接端不可傳該欄位；`method` 只要有值就做完全比對（`get_api_list_logic.go:44-46`）。
- `path`、`description`、`group`、`serviceName` 查詢為區分大小寫的包含比對（`get_api_list_logic.go:36-49`）；前端 mock 不分大小寫。
- 清單依 id 遞減排序（`rpc/ent/pagination.go:79`）；前端 mock 依 id 遞增，新增的資料排在最前。
- 畫面的方法欄非必填、沒有預設值；未傳 `method` 時資料庫預設 `POST`（`rpc/ent/schema/api.go`）。前端新增時未選擇會送空字串，串接端需省略該欄位；編輯時方法欄為空白，未選擇就不傳。
- 查詢列的方法選項只有 `GET`、`POST`（比照設計稿），無法以其他方法篩選。
- 描述欄在後端儲存的是多語言鍵或原文，翻譯結果在 `trans`（`api/internal/logic/api/get_api_list_logic.go:65`）；清單需顯示 `trans`，查詢比對的是 `description` 原值，編輯表單需帶原值。
- `group` 只有在 `pageSize` 大於 1000 時回傳翻譯值（`get_api_list_logic.go:51-55`）。
- `path` 與 `method` 組合唯一（`rpc/ent/schema/api.go:47-52`）；新增重複組合會回成功但不建立也不更新資料（`create_api_logic.go:33-43`）。
- 更新與刪除不異動 Casbin 規則（`rpc/internal/logic/api/update_api_logic.go`、`delete_api_logic.go`）；刪除接口會連帶刪除套餐與接口的關聯 `plan_apis`（`rpc/ent/migrate/schema.go:428-442`）。

## 字典管理

platform 的字典管理頁。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 清單、名稱查詢、分頁 | `POST /dictionary/list` | 有 | `api/desc/core/dictionary.api:80`、`rpc/internal/logic/dictionary/get_dictionary_list_logic.go:36` |
| 新增字典 | `POST /dictionary/create` | 有 | `api/desc/core/dictionary.api:68`、`rpc/internal/logic/dictionary/create_dictionary_logic.go` |
| 編輯字典、狀態開關 | `POST /dictionary/update` | 有 | `api/desc/core/dictionary.api:72`、`rpc/internal/logic/dictionary/update_dictionary_logic.go` |
| 刪除、批次刪除 | `POST /dictionary/delete` | 有 | `api/desc/core/dictionary.api:76`、`rpc/internal/logic/dictionary/delete_dictionary_logic.go` |
| 前往鍵值管理 | 無（僅前端導航） | 不需要 | |

### Request / Response

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/dictionary/list` | `page`、`pageSize`、`name`；回 `total`、`data`（`id`、`createdAt`、`trans`、`title`、`name`、`status`、`desc`、`isPublic`） | 無 |
| `/dictionary/create`、`/dictionary/update` | `id`、`title`、`name`、`desc`、`isPublic`、`status` | 無 |
| `/dictionary/delete` | `ids` | 無 |

### 不足事項

- 顯示名稱、名稱在 `.api` 定義為選填，但新增時資料庫必填，漏傳回 400（`rpc/ent/schema/dictionary.go:18-21`、`rpc/ent/dictionary_create.go:189-192`）；更新時為選填。
- 後端長度限制：`title`、`name` 1 至 50、`desc` 最多 200、`status` 小於 20、查詢 `name` 最多 50（`api/desc/core/dictionary.api:12-48`）；畫面沒有長度限制。
- 名稱查詢為區分大小寫的包含比對（`get_dictionary_list_logic.go:34`）；清單依 id 遞減排序（`rpc/ent/pagination.go:322`）。
- `name` 唯一（`rpc/ent/schema/dictionary.go:20`）。
- 顯示名稱的翻譯結果在 `trans`，清單需顯示 `trans`，編輯表單需帶 `title`。
- 刪除字典會一併刪除其鍵值（`delete_dictionary_logic.go:37-42`）。
- 更新字典只清除新名稱的公開狀態快取 `DICTIONARY:PUBLIC_STATE:<name>`（`api/internal/logic/dictionary/update_dictionary_logic.go:48`），不清除鍵值快取 `DICTIONARY:<name>`；刪除字典不清除任何快取。
- 公開讀取端點在建立快取的那一次請求只檢查 `isPublic`，停用但公開的字典該次仍會回傳資料（`api/internal/logic/publicapi/get_public_dictionary_detail_by_dictionary_name_logic.go:46-58`）。

## 鍵值管理

platform 的鍵值管理頁（由字典管理進入）。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 取得所屬字典 | `POST /dictionary` | 有 | `api/desc/core/dictionary.api:84` |
| 清單、鍵查詢、分頁 | `POST /dictionary_detail/list` | 有 | `api/desc/core/dictionary_detail.api:91`、`rpc/internal/logic/dictionarydetail/get_dictionary_detail_list_logic.go:40` |
| 新增鍵值 | `POST /dictionary_detail/create` | 有 | `api/desc/core/dictionary_detail.api:79`、`api/internal/logic/dictionarydetail/create_dictionary_detail_logic.go` |
| 編輯鍵值、狀態開關 | `POST /dictionary_detail/update` | 有 | `api/desc/core/dictionary_detail.api:83`、`api/internal/logic/dictionarydetail/update_dictionary_detail_logic.go` |
| 刪除、批次刪除 | `POST /dictionary_detail/delete` | 有 | `api/desc/core/dictionary_detail.api:87`、`api/internal/logic/dictionarydetail/delete_dictionary_detail_logic.go` |

### Request / Response

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/dictionary` | `id`；回 `title`、`name` 等字典欄位 | 無 |
| `/dictionary_detail/list` | `page`、`pageSize`、`key`、`dictionaryId`；回 `total`、`data`（`id`、`createdAt`、`trans`、`title`、`key`、`value`、`sort`、`status`、`dictionaryId`） | 無 |
| `/dictionary_detail/create`、`/dictionary_detail/update` | `id`、`title`、`key`、`value`、`sort`、`status`、`dictionaryId` | 無 |
| `/dictionary_detail/delete` | `ids` | 無 |

### 不足事項

- 顯示名稱、鍵、值在 `.api` 定義為選填，但新增時資料庫必填，漏傳回 400（`rpc/ent/schema/dictionary_detail.go:18-23`、`rpc/ent/dictionarydetail_create.go:202-208`）；更新時為選填。
- 後端限制：`title` 最多 50、`key` 最多 80、`value` 最多 100、`sort` 小於 10000 的非負整數、`status` 小於 20、查詢 `key` 最多 80（`api/desc/core/dictionary_detail.api:9-51`）；畫面沒有長度限制，排序只擋負數。
- 排序欄留空時前端送空字串，串接時需省略該欄位。
- 新增與更新都直接取 `dictionaryId` 的值（`create_dictionary_detail_logic.go:45`、`update_dictionary_detail_logic.go:46`）；目前前端的編輯只送有值或使用者填寫的表單欄位與 `id`、狀態開關只送 `id`、`status`，串接時需一併帶 `dictionaryId`。
- 刪除以 `ids[0]` 查所屬字典並只清除該字典的快取（`delete_dictionary_detail_logic.go:32-42`）；`ids` 為空陣列時沒有防護。
- 同一字典內的 `key` 後端沒有唯一限制（`rpc/ent/schema/dictionary_detail.go`）；前端 mock 會阻擋重複。
- 鍵查詢為區分大小寫的包含比對（`get_dictionary_detail_list_logic.go:38`）；清單依 `sort` 遞增排序（`get_dictionary_detail_list_logic.go:41`）；前端 mock 不依 `sort` 排序，新增的資料排在最前。
- 顯示名稱的翻譯結果在 `trans`，清單需顯示 `trans`，編輯表單需帶 `title`。

## 第三方登入管理

platform 的第三方登入管理頁。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 清單、名稱查詢、分頁 | `POST /oauth_provider/list` | 有 | `api/desc/core/oauth_provider.api:147`、`rpc/internal/logic/oauthprovider/get_oauth_provider_list_logic.go:32` |
| 新增第三方 | `POST /oauth_provider/create` | 有 | `api/desc/core/oauth_provider.api:135`、`rpc/internal/logic/oauthprovider/create_oauth_provider_logic.go` |
| 編輯第三方 | `POST /oauth_provider/update` | 有 | `api/desc/core/oauth_provider.api:139`、`rpc/internal/logic/oauthprovider/update_oauth_provider_logic.go` |
| 刪除、批次刪除 | `POST /oauth_provider/delete` | 有 | `api/desc/core/oauth_provider.api:143`、`rpc/internal/logic/oauthprovider/delete_oauth_provider_logic.go` |

### Request / Response

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/oauth_provider/list` | `page`、`pageSize`、`name`；回 `total`、`data`（`id`、`createdAt`、`updatedAt`、`name`、`clientId`、`clientSecret`、`redirectUrl`、`scopes`、`authUrl`、`tokenUrl`、`authStyle`、`infoUrl`） | 無 |
| `/oauth_provider/create`、`/oauth_provider/update` | `id`、`name`、`clientId`、`clientSecret`、`redirectUrl`、`scopes`、`authUrl`、`tokenUrl`、`authStyle`、`infoUrl` | 無 |
| `/oauth_provider/delete` | `ids` | 無 |

### 不足事項

- 清單與單筆回應包含 `clientSecret` 明文（`get_oauth_provider_list_logic.go:52`、`get_oauth_provider_by_id_logic.go:41`）；畫面清單不顯示密鑰。編輯表單只帶入名稱與客戶端 ID，密鑰、三個網址、取得個人資訊地址與鑑權方式開啟時為空白且必填，每次編輯都需重新填寫；權限範圍空白時不傳。
- 所有欄位在 `.api` 定義為選填；新增時資料庫必填 `name`、`clientId`、`clientSecret`、`redirectUrl`、`scopes`、`authUrl`、`tokenUrl`、`authStyle`、`infoUrl`，漏傳回 400（`rpc/ent/schema/oauth_provider.go:18-36`、`rpc/ent/oauthprovider_create.go:157` 起）。`scopes` 畫面非必填，串接時需傳空字串，不可省略。
- 更新時直接取 `id` 與 `name` 的值（`update_oauth_provider_logic.go:30`、`:45`）；未帶 `id` 或 `name` 時會解參考空指標。
- 後端限制：`name` 最多 30、`clientId` 最多 80、`clientSecret` 最多 100、`redirectUrl`、`authUrl`、`tokenUrl`、`infoUrl` 最多 300、`scopes` 最多 100、`authStyle` 小於 20、查詢 `name` 最多 30（`api/desc/core/oauth_provider.api`）；畫面沒有長度與上限限制。
- 名稱查詢為區分大小寫的包含比對（`get_oauth_provider_list_logic.go:35`）；前端 mock 不分大小寫。
- 清單依 id 遞減排序（`rpc/ent/pagination.go:565`）；前端 mock 依 seed 順序，新增的資料排在最前。
- `name` 唯一（`rpc/ent/schema/oauth_provider.go:18`），重複回 400。
- 登入設定以名稱快取於 RPC 記憶體（`oauth_login_logic.go:44`）：更新只清除新名稱的快取，改名後舊名稱的快取仍在；刪除不清除快取。
- 取得個人資訊地址另以名稱快取於 `userInfoURL`（`oauth_login_logic.go:21`、`:61-63`、`oauth_callback_logic.go:74-80`），只在缺值時寫入，更新與刪除都不清除（`update_oauth_provider_logic.go:45-47`）；登入過一次後修改 `infoUrl`，即使未改名，也要重啟 RPC 才生效。

## 令牌管理

platform 的令牌管理頁。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 清單、用戶名／暱稱／信箱／UUID 查詢、分頁 | `POST /token/list` | 有 | `api/desc/core/token.api:90`、`rpc/internal/logic/token/get_token_list_logic.go:35` |
| 狀態開關 | `POST /token/update` | 有 | `api/desc/core/token.api:82`、`rpc/internal/logic/token/update_token_logic.go:37` |
| 刪除 | `POST /token/delete` | 有 | `api/desc/core/token.api:86`、`rpc/internal/logic/token/delete_token_logic.go:32` |

畫面沒有新增、編輯與批次刪除。

### Request / Response

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `/token/list` | `page`、`pageSize`、`username`、`nickname`、`email`、`uuid`；回 `total`、`data`（`id`、`createdAt`、`status`、`uuid`、`token`、`source`、`username`、`expiredAt`） | 無 |
| `/token/update` | `id`、`status`、`source` | 無 |
| `/token/delete` | `ids` | 無 |

### 不足事項

- 清單與單筆回應包含完整的 Token 原文（`get_token_list_logic.go:82`、`get_token_by_id_logic.go:42`）；畫面顯示為截斷字串（`eyJhbGci…`），目前前端照回傳值顯示，串接時需自行截斷或由後端遮蔽。
- 刪除只移除資料庫紀錄，未寫入 Redis 黑名單（`delete_token_logic.go:33`），已簽發的 Token 在到期前仍可使用；畫面刪除確認文字為「刪除後該令牌立即失效。」。停用（`status` 2）會寫入黑名單、啟用會移除（`update_token_logic.go:46-61`）。
- 更新在 `.api` 定義的欄位皆為選填，但 RPC 直接取 `status` 的值（`update_token_logic.go:46`）；未帶 `status` 時會解參考空指標；未帶 `id` 同樣會（`update_token_logic.go:38`）。
- 查詢欄位留空時串接端不可傳該欄位；任一欄位有值（含空字串）就改為先查使用者再查其 Token（`get_token_list_logic.go:38-73`）。
- 查詢皆為完全比對（`get_token_list_logic.go:47-61`）；前端 mock 為不分大小寫的包含比對。
- 查詢條件只取第一個符合的使用者；找不到使用者回 404，不是空清單（`get_token_list_logic.go:63-66`）。
- 清單依 id 遞減排序（`rpc/ent/pagination.go:970`），id 為 UUID，不代表建立時間先後。
- OAuth 登入建立的 Token 未帶 `username`（`api/internal/logic/oauthprovider/oauth_callback_logic.go:50`），資料庫預設 `unknown`（`rpc/ent/schema/token.go:23-25`）。

## 租戶管理

platform 的租戶管理頁。後端只有 ent schema（`rpc/ent/schema/tenant.go`），`api/desc/core/`、`rpc/desc/` 沒有租戶定義。

### 功能與 API

| 畫面功能 | 建議 API | 後端 | 備註 |
|----------|----------|------|------|
| 清單、租戶名稱／聯絡人名稱／聯絡人手機號／套餐查詢、分頁 | `POST /tenant/list` | 無 | |
| 新增租戶 | `POST /tenant/create` | 無 | |
| 編輯租戶、狀態開關 | `POST /tenant/update` | 無 | 編輯表單只帶入租戶名稱、聯絡人名稱與狀態 |
| 刪除、批次刪除 | `POST /tenant/delete` | 無 | |
| 套餐下拉選單（查詢列與表單） | `POST /plan/list` | 無 | 見「租戶套餐管理」 |
| 重置租戶管理員權限（依目前套餐重新授權） | `POST /tenant/reauthorize/admin` | 無 | |
| 以管理員身分登入租戶後台（退出目前帳戶） | 取得租戶管理員權杖的端點 | 無 | 目前帳戶登出用既有的 `GET /user/logout`；對話框文字建議寫入稽核紀錄，`rpc/ent/schema/` 沒有稽核紀錄資料表 |

### Request / Response

| API | 畫面需要的欄位 |
|-----|----------------|
| `/tenant/list` | `page`、`pageSize`、`name`、`contactName`、`contactMobile`、`planId`；回 `total`、`data`（`id`、`name`、`contactName`、`contactMobile`、`remark`、`email`、`planId`、`expiredAt`、`status`、`createdAt`） |
| `/tenant/create` | `name`、`contactName`、`contactMobile`、`remark`、`email`、`planId`、`expiredAt`、`status` |
| `/tenant/update` | 同上加 `id`；狀態開關只傳 `id`、`status`，其餘欄位需可省略 |
| `/tenant/delete` | `ids` |
| `/tenant/reauthorize/admin` | `id` |
| 登入租戶後台 | `id`；回租戶管理員的 `token`、`expire` |

### Schema 比對

| 畫面欄位 | 欄位 | 必填 | 唯一 | 位置 |
|----------|------|------|------|------|
| ID、建立時間 | `id`、`created_at` | 系統產生 | `id` | `rpc/ent/schema/tenant.go:42` |
| 租戶名稱 | `name` | 是 | 是 | `tenant.go:20` |
| 聯絡人名稱 | `contact_name` | 是 | 否 | `tenant.go:22` |
| 聯絡人手機號 | `contact_mobile` | 是 | 否 | `tenant.go:24` |
| 信箱 | `email` | 否 | 否 | `tenant.go:26` |
| 備註 | `remark` | 否 | 否 | `tenant.go:28` |
| 到期時間 | `expired_at` | 是 | 否 | `tenant.go:30` |
| 套餐 | `plan_id`（外鍵 `sys_plans`） | 是 | 否 | `tenant.go:35`、`:49` |
| 狀態 | `status`（預設 1） | 否 | 否 | `tenant.go:43` |

畫面欄位的必填設定與 schema 一致，清單與表單沒有缺少的欄位。

### 不足事項

- schema 沒有指向租戶管理員帳號或角色的欄位；「重置租戶管理員權限」與「登入租戶後台」需要能找出該租戶的管理員。
- 新增租戶表單沒有管理員帳號與密碼欄位。
- schema 的字串欄位沒有長度與格式限制；手機號（8 到 18 位數字）與信箱格式只在前端檢查。
- 畫面的到期時間只能選日期，清單顯示到秒。編輯時欄位為空白且必填；選到與原值同一天時沿用原時分秒，改選其他日期時為 00:00:00。
- `entenum.TenantDefaultId` 為 1，既有資料表的 `tenant_id` 預設值即此值。

## 租戶套餐管理

platform 的租戶套餐管理頁。後端只有 ent schema（`rpc/ent/schema/plan.go`），`api/desc/core/`、`rpc/desc/` 沒有套餐定義。

### 功能與 API

| 畫面功能 | 建議 API | 後端 | 位置 |
|----------|----------|------|------|
| 清單、名稱／描述／備註查詢、分頁 | `POST /plan/list` | 無 | |
| 新增套餐 | `POST /plan/create` | 無 | |
| 編輯套餐、狀態開關 | `POST /plan/update` | 無 | |
| 刪除、批次刪除 | `POST /plan/delete` | 無 | |
| 菜單權限：菜單樹 | `GET /menu/list` | 有 | `api/desc/core/menu.api:236` |
| 菜單權限：讀取勾選、儲存 | `POST /authority/menu/plan`、`POST /authority/menu/plan/create_or_update` | 無 | |
| 接口權限：接口清單 | `POST /api/list` | 有 | `api/desc/core/api.api:109` |
| 接口權限：讀取勾選、儲存 | `POST /authority/api/plan`、`POST /authority/api/plan/create_or_update` | 無 | |

### Request / Response

| API | 畫面需要的欄位 |
|-----|----------------|
| `/plan/list` | `page`、`pageSize`、`name`、`description`、`remark`；回 `total`、`data`（`id`、`name`、`description`、`price`、`remark`、`status`、`createdAt`） |
| `/plan/create` | `name`、`description`、`price`、`remark`、`status` |
| `/plan/update` | 同上加 `id`；狀態開關只傳 `id`、`status`，其餘欄位需可省略 |
| `/plan/delete` | `ids` |
| 菜單權限 | 讀取 `id`，回 `menuIds`；儲存 `planId`、`menuIds` |
| 接口權限 | 讀取 `id`，回 `path`、`method` 清單；儲存 `planId`、`data`（`path`、`method`） |

### Schema 比對

| 畫面欄位 | 欄位 | 必填 | 唯一 | 位置 |
|----------|------|------|------|------|
| 建立時間 | `created_at` | 系統產生 | 否 | `rpc/ent/schema/plan.go:32` |
| 名稱 | `name` | 是 | 是 | `plan.go:19` |
| 描述 | `description` | 是 | 否 | `plan.go:21` |
| 價格 | `price`（`uint32`） | 是 | 否 | `plan.go:23` |
| 備註 | `remark` | 否 | 否 | `plan.go:25` |
| 狀態 | `status`（預設 1） | 否 | 否 | `plan.go:33` |
| 菜單權限 | `plan_menus`（`plan_id`、`menu_id`） | | | `plan.go:39` |
| 接口權限 | `plan_apis`（`plan_id`、`api_id`） | | | `plan.go:40` |

清單與表單沒有缺少的欄位。

### 不足事項

- `price` 是無號整數；表單的數字欄可輸入小數。
- 描述在畫面與 schema 都是必填。編輯表單的描述欄開啟時為空白，每次編輯都需重新填寫；備註未填寫時不傳。
- `plan_apis` 存接口 id，接口權限對話框以 `path`、`method` 讀寫，後端需轉換。
- `sys_tenants.plan_id` 外鍵的刪除行為是 `NoAction`（`rpc/ent/migrate/schema.go:310-315`），刪除仍有租戶使用的套餐會失敗；前端 mock 沒有此限制。
- `/api/list` 的分頁與翻譯限制同「角色管理」。

## 個人資訊

platform 與 tenant 的個人資訊頁（`/profile`），兩者欄位與功能相同。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 讀取個人資訊（表單比照設計稿不帶入欄位值） | `GET /user/profile` | 有 | `api/desc/core/user.api:398-399`、`api/internal/logic/user/get_user_profile_logic.go:29` |
| 個人資訊設定提交 | `POST /user/profile` | 有 | `api/desc/core/user.api:402-403`、`api/internal/logic/user/update_user_profile_logic.go:29` |
| 提交後更新帳號選單的暱稱 | `GET /user/info` | 有 | `api/desc/core/user.api:390-391` |
| 修改密碼 | `POST /user/change_password` | 有 | `api/desc/core/user.api:386-387`、`api/internal/logic/user/change_password_logic.go:31` |
| 複製令牌 | `GET /user/access_token` | 有 | `api/desc/core/user.api:414-415`、`api/internal/logic/user/access_token_logic.go:37` |
| 上傳頭像 | 無 | 無 | `api/desc/` 沒有上傳端點 |

### Request / Response

| API | 現有欄位 | 缺少（相對畫面欄位） |
|-----|----------|----------------------|
| `GET /user/profile` | 回 `nickname`、`avatar`、`mobile`、`email` | 無 |
| `POST /user/profile` | `nickname`、`avatar`、`mobile`、`email` | 無 |
| `/user/change_password` | `oldPassword`、`newPassword` | 無 |
| `/user/access_token` | 回 `token`、`expiredAt` | 無 |

### Schema 比對

| 畫面欄位 | 畫面必填 | `.api` 必填（`api/desc/core/user.api`） | DB 必填（`rpc/ent/schema/user.go`） | 唯一 |
|----------|----------|------------------------------------------|-------------------------------------|------|
| 頭像 | 否 | 否，最長 300（`:274`） | 否，MySQL `varchar(512)`（`:37-40`） | 否 |
| 暱稱 | 是 | 否，英數且最長 10（`:271`） | 是（`:27`） | `(tenant_id, nickname)`（`:71`） |
| 手機號碼 | 否 | 否，數字且最長 18（`:277`） | 否（`:33`） | 否 |
| 信箱 | 是 | 否，信箱格式且最長 100（`:280`） | 否（`:35`） | 否 |
| 舊密碼 | 是 | 是，最長 30（`:155`） | `password` 必填（`:25`） | 否 |
| 新密碼 | 是 | 是，最長 30（`:158`） | 同上 | 否 |

欄位名稱與數量一致，畫面原樣送出所需的欄位後端都有。

### 不足事項

- 表單開啟時為空白，提交只傳有填寫的欄位；暱稱與信箱必填。
- 沒有頭像上傳端點。前端以 data URL 帶入 `avatar`，通常超過 `.api` 的 300 字元限制。
- 前端不檢查暱稱的字元與長度；後端只收英數（含 Unicode 文字）且最多 10 字。
- 手機號碼前端要求 8 到 18 位數字；後端只限數字且最多 18 位。
- 新密碼前端要求 6 至 30 字元；`.api` 沒有最短長度（`user.api:158`）。
- 修改密碼後後端封鎖該使用者的全部權杖，包含目前的工作階段（`rpc/internal/logic/user/update_user_logic.go:76-81`）；前端 mock 修改後維持登入。
- 個人資訊更新不檢查手機與信箱是否重複（`update_user_logic.go:42-52`），新增用戶時才檢查。
- `/user/access_token` 寫入令牌紀錄失敗時沒有回報錯誤（`access_token_logic.go:67-79`）。
- 存取令牌有效期為 1 小時（`api/etc/core.yaml:51`）；畫面沒有顯示有效期。
- 上述端點都經 Casbin 授權（`api/desc/core/user.api:358-362`、`api/internal/middleware/authority_middleware.go:59`），角色未被授權這些接口時個人資訊頁會回 403。

## 未開通的功能

tenant 後台開啟套餐未包含或僅平台提供的功能網址時顯示。

### 功能與 API

| 畫面功能 | API | 後端 | 位置 |
|----------|-----|------|------|
| 判斷功能是否已開通 | `GET /user/info` 的 `features` | 無此欄位 | `api/desc/core/user.api:390-391`、`api/internal/logic/user/get_user_info_logic.go:36-48` |
| 返回控制台 | 無（僅前端） | 不需要 | |

### 不足事項

- `/user/info` 不回傳 `features`，目前由 mock 提供（`frontend/packages/core/src/mock/auth.js`）。
- 僅平台提供的網址清單寫在前端（`frontend/apps/tenant/src/menu-items/index.js`）。

## 沒有對應設計稿的路由

| 後台 | 路由 | 現況 |
|------|------|------|
| tenant | `/role`、`/department`、`/position` | `features` 包含時沿用 platform 的頁面（`frontend/apps/tenant/src/routes/MainRoutes.jsx`）；目前 mock 只開通用戶管理，未開通時標題為「未開通的功能」、內容顯示「目前套餐未包含此功能」。設計稿的 tenant 選單只有用戶管理 |
