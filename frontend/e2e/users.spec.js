import { test, expect } from '@playwright/test';
import { injectAuth } from './helpers/setup.js';

const TEST_USERNAME = `e2e_user_${Date.now()}`;

test.describe('用戶管理', () => {
    test.beforeEach(async ({ page }) => {
        await injectAuth(page);
        await page.goto('/user');
        await page.waitForLoadState('networkidle');
    });

    test('顯示用戶列表', async ({ page }) => {
        await expect(page.getByRole('columnheader', { name: '用戶名' })).toBeVisible();
        await expect(page.getByRole('columnheader', { name: '暱稱' })).toBeVisible();
        await expect(page.getByRole('columnheader', { name: '信箱' })).toBeVisible();
        await expect(page.getByRole('columnheader', { name: '狀態' })).toBeVisible();
    });

    test('新增用戶', async ({ page }) => {
        await page.getByRole('button', { name: '新增用戶' }).click();
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();

        await dialog.getByLabel('用戶名', { exact: false }).fill(TEST_USERNAME);
        await dialog.getByLabel('暱稱', { exact: false }).fill(`E2E_${String(Date.now()).slice(-6)}`);
        await dialog.getByLabel('信箱', { exact: false }).fill(`${TEST_USERNAME}@example.com`);
        await dialog.getByLabel('密碼', { exact: false }).fill('Test1234!');
        // 手機號碼需填唯一值以避免資料衝突
        const TEST_MOBILE = `09${String(Date.now()).slice(-8)}`;
        await dialog.getByLabel('手機號碼', { exact: false }).fill(TEST_MOBILE);

        // 等待角色選項載入，然後選擇第一個
        const roleSelect = dialog.getByLabel('角色', { exact: false });
        await roleSelect.waitFor({ state: 'attached' });
        // 等待 option 載入（選項數量 > 0）
        await page.waitForFunction(() => {
            const sel = document.querySelector('[aria-label*="角色"] select, select[name="roleIds"], form [role="dialog"] select');
            const allSelects = document.querySelectorAll('[role="dialog"] select');
            return Array.from(allSelects).some(s => s.options.length > 1);
        }, { timeout: 5000 }).catch(() => {});
        await roleSelect.selectOption({ index: 1 });

        // 狀態欄位為 RadioGroup，預設已選 啟用，不需要額外操作

        await dialog.getByRole('button', { name: '確認' }).click();

        // 等待 dialog 關閉
        await expect(dialog).not.toBeVisible({ timeout: 10000 });
        await page.waitForLoadState('networkidle');

        // 新增後搜尋確認存在（避免分頁問題）
        await page.locator('input[name="username"]').fill(TEST_USERNAME);
        await page.getByRole('button', { name: '搜尋', exact: true }).click();
        await page.waitForLoadState('networkidle');
        await expect(page.getByText(TEST_USERNAME).first()).toBeVisible({ timeout: 5000 });
    });

    test('搜尋用戶', async ({ page }) => {
        await page.locator('input[name="username"]').fill('admin');
        await page.getByRole('button', { name: '搜尋', exact: true }).click();
        await page.waitForLoadState('networkidle');
        await expect(page.getByText('admin').first()).toBeVisible();
    });

    test('編輯用戶', async ({ page }) => {
        // 先搜尋找到用戶，等待 API 回應確保結果更新
        const searchDone = page.waitForResponse(r => r.url().includes('/user/list') || r.url().includes('/core/user'));
        await page.locator('input[name="username"]').fill(TEST_USERNAME);
        await page.getByRole('button', { name: '搜尋', exact: true }).click();
        await searchDone;
        await page.waitForLoadState('networkidle');

        const row = page.getByRole('row').filter({ hasText: TEST_USERNAME });
        await expect(row).toBeVisible({ timeout: 10000 });
        await row.hover();
        await row.getByRole('button', { name: '編輯' }).click();
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();

        // 等待角色選項透過 API 載入（避免 combobox invalid 錯誤）
        await page.waitForLoadState('networkidle');
        // 若角色 combobox 仍無效，重新選擇第一個選項
        const roleSelect = dialog.locator('select').last();
        const roleOptions = await roleSelect.locator('option').count();
        if (roleOptions > 1) {
            await roleSelect.selectOption({ index: 1 });
        }

        const UPDATED_NICKNAME = `E2E_upd_${String(Date.now()).slice(-6)}`;
        const nicknameField = dialog.getByLabel('暱稱', { exact: false });
        await nicknameField.clear();
        await nicknameField.fill(UPDATED_NICKNAME);
        await dialog.getByRole('button', { name: '確認' }).click();

        // 等待 dialog 關閉
        await expect(dialog).not.toBeVisible({ timeout: 10000 });

        // 重新載入頁面後搜尋確認暱稱更新
        await injectAuth(page);
        await page.goto('/user');
        await page.waitForLoadState('networkidle');

        const refreshDone = page.waitForResponse(r => r.url().includes('/user/list') || r.url().includes('/core/user'));
        await page.locator('input[name="username"]').fill(TEST_USERNAME);
        await page.getByRole('button', { name: '搜尋', exact: true }).click();
        await refreshDone;
        await page.waitForLoadState('networkidle');
        await expect(page.getByRole('row').filter({ hasText: UPDATED_NICKNAME })).toBeVisible({ timeout: 5000 });
    });

    test('刪除用戶', async ({ page }) => {
        // 先搜尋找到用戶，等待 API 回應確保結果更新
        const searchDone = page.waitForResponse(r => r.url().includes('/user/list') || r.url().includes('/core/user'));
        await page.locator('input[name="username"]').fill(TEST_USERNAME);
        await page.getByRole('button', { name: '搜尋', exact: true }).click();
        await searchDone;
        await page.waitForLoadState('networkidle');

        const row = page.getByRole('row').filter({ hasText: TEST_USERNAME });
        await expect(row).toBeVisible({ timeout: 10000 });
        await row.hover();
        await row.getByRole('button', { name: '刪除' }).click();

        const confirmDialog = page.getByRole('dialog');
        await expect(confirmDialog).toBeVisible();
        await confirmDialog.getByRole('button', { name: '刪除' }).click();

        await page.waitForLoadState('networkidle');
        await expect(row).not.toBeVisible({ timeout: 5000 });
    });
});
