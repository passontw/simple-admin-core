# Frontend

yarn workspaces monorepo（Vite、React 19、Redux、redux-saga、MUI Berry 主題，JavaScript），包含兩個後台。

| 目錄 | 內容 |
|------|------|
| `apps/platform` | 平台營運後台（埠 5173） |
| `apps/tenant` | 租戶後台（埠 5174） |
| `packages/ui` | 主題、版面、清單、搜尋、對話框、表單元件，只由 props 接收資料與事件 |
| `packages/core` | constants、actions、reducers、sagas、apis、store、middlewares、mock |
| `packages/features` | 兩個後台共用的 screens、layout 與元件 |

分層比照 react-skelton 骨架：

- 資料流：`screens/XxxScreen/view.jsx -> index.js (connect) -> action -> saga -> apis -> mock`，結果由 reducer 寫回 store。
- 只有 `sagas/` 呼叫 `apis/`，只有 `apis/` 使用 `mock/`。
- 各 app 的 `src/` 包含 `screens/`、`menu-items/`、`routes/`、`App.jsx`、`main.jsx`。
- 清單領域的 action、reducer、saga、api 由 factory 產生；新增領域時於 `constants/actionTypes.js` 的 `CRUD_DOMAINS` 登記。
- 登入狀態存於 sessionStorage，重新整理仍保持登入；偏好設定與記住的帳號存於 localStorage。

## 啟動

- `yarn install`
- `yarn dev:platform`、`yarn dev:tenant`
- `yarn build`、`yarn lint`、`yarn test`

`VITE_TENANT_APP_URL` 設定平台端「登入租戶後台」的目標網址（預設 `http://localhost:5174`），寫在本目錄的 `.env`。

## E2E 測試

使用 Playwright，測試對象為 `apps/tenant`（埠 5174）。

### 前置條件

- 後端 API（埠 9100）與 Redis 必須啟動
- 前端 dev server（埠 5174）必須啟動
- Redis 連線設定於 `e2e/global-setup.js`（預設 `redis://:change_me_redis@127.0.0.1:6379/0`）

### 執行測試

```bash
yarn test:e2e
```

### 產生 HTML 報告

每次執行 `yarn test:e2e` 後，HTML 報告會自動產生於 `playwright-report/index.html`。

開啟報告：

```bash
yarn playwright show-report
```

報告包含每個測試的執行結果、截圖（失敗時）與 trace。

### 測試範圍

| 檔案 | 測試項目 |
|------|---------|
| `e2e/login.spec.js` | 登入成功、密碼錯誤、驗證碼錯誤、未登入跳轉 |
| `e2e/profile.spec.js` | 顯示個人資料、更新個人資料、修改密碼錯誤 |
| `e2e/roles.spec.js` | 顯示列表、新增、搜尋、編輯、刪除角色 |
| `e2e/users.spec.js` | 顯示列表、新增、搜尋、編輯、刪除用戶 |

## Mock 資料

目前所有資料來自記憶體中的 mock，重新整理頁面即還原。開發用帳號密碼與驗證碼定義於 `packages/core/src/mock/seed.js`。

## 對接後端

改寫 `packages/core/src/apis/`：以 axios 實作相同介面的函式，失敗時拋出帶有顯示訊息的 `Error`。API 契約以上層 `api/desc/` 的 `.api` 檔為準；租戶與套餐尚無後端契約。
