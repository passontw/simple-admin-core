# 頁面 API 需求

依據設計稿的頁面比對目前後端。行號以記錄當下的工作區（含未提交的後端改動）為準。前端目前使用 mock，尚未串接後端。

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

- 前端沒有呼叫 `GET /captcha`，不會送 `captchaId`，畫面顯示的是 mock 固定值。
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
