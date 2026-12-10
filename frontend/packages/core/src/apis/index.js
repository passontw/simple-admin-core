import { createMockApi } from '../mock/createMockApi';

/**
 * 目前以記憶體 mock 實作。改接後端時，於此建立 axios instance，
 * 以 getToken 設定 Authorization，並改寫同目錄各檔的函式。
 */
let server;

export const setupApis = (scope, options) => {
    server = createMockApi(scope, options);
};

export const getServer = () => server;
