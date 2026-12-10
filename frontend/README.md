# Frontend

yarn workspaces monorepo（Vite、React 19、Redux、redux-saga、MUI Berry 主題，JavaScript），包含兩個後台。

| 目錄 | 內容 |
|------|------|
| `apps/platform` | 平台營運後台（埠 5173） |
| `apps/tenant` | 租戶後台（埠 5174） |
| `packages/ui` | 主題、版面、清單、搜尋、對話框、表單元件 |
| `packages/core` | store、認證、API 函式、mock 伺服器與資料 |
| `packages/features` | 兩個後台共用的頁面 |

## 啟動

- `yarn install`
- `yarn dev:platform`、`yarn dev:tenant`
- `yarn build`、`yarn lint`、`yarn test`

`VITE_TENANT_APP_URL` 設定平台端「登入租戶後台」的目標網址（預設 `http://localhost:5174`），寫在本目錄的 `.env`。

## Mock 資料

目前所有資料來自記憶體中的 mock，重新整理頁面即還原。開發用帳號密碼與驗證碼定義於 `packages/core/src/mock/seed.js`，開發模式的登入頁會預先填入帳密。

## 對接後端

以相同介面的 HTTP 實作取代 `packages/core/src/mock/createMockApi.js`。API 契約以上層 `api/desc/` 的 `.api` 檔為準；租戶與套餐尚無後端契約。
