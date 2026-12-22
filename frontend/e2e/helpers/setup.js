import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** 將 globalSetup 儲存的 token 注入 sessionStorage，繞過登入流程 */
export async function injectAuth(page) {
    const authState = JSON.parse(readFileSync(join(__dirname, '../auth-state.json'), 'utf-8'));
    // Redux Persist 以 `persist:<key>` 存儲，且每個欄位值都是再次 JSON.stringify 的字串
    const persistKey = 'persist:sa.tenant.auth';
    const persistValue = JSON.stringify({
        session: JSON.stringify(authState),
        locked: JSON.stringify(false),
        _persist: JSON.stringify({ version: -1, rehydrated: true })
    });
    await page.addInitScript(({ key, value }) => {
        sessionStorage.setItem(key, value);
    }, { key: persistKey, value: persistValue });
}
