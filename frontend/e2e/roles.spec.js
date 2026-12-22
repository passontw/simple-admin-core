import { test, expect } from '@playwright/test';
import { injectAuth } from './helpers/setup.js';

const TEST_ROLE_NAME = `e2e_role_${Date.now()}`;
const TEST_ROLE_CODE = `e2e${String(Date.now()).slice(-8)}`;

test.describe('角色管理', () => {
    test.beforeEach(async ({ page }) => {
        await injectAuth(page);
        await page.goto('/role');
        await page.waitForLoadState('networkidle');
    });

    test('顯示角色列表', async ({ page }) => {
        await expect(page.getByRole('columnheader', { name: '名稱' })).toBeVisible();
        await expect(page.getByRole('columnheader', { name: '角色代碼' })).toBeVisible();
        await expect(page.getByRole('columnheader', { name: '狀態' })).toBeVisible();
    });

    test('新增角色', async ({ page }) => {
        await page.getByRole('button', { name: '新增角色' }).click();
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();

        await dialog.locator('input[name="name"]').fill(TEST_ROLE_NAME);
        await dialog.locator('input[name="code"]').fill(TEST_ROLE_CODE);
        await dialog.locator('input[name="sort"]').fill('10');

        await dialog.getByRole('button', { name: '確認' }).click();

        // 等待 dialog 關閉
        await expect(dialog).not.toBeVisible({ timeout: 10000 });
        await page.waitForLoadState('networkidle');

        // 搜尋確認新增成功
        await page.locator('input[name="name"]').fill(TEST_ROLE_NAME);
        await page.getByRole('button', { name: '搜尋', exact: true }).click();
        await page.waitForLoadState('networkidle');
        await expect(page.getByText(TEST_ROLE_NAME)).toBeVisible({ timeout: 5000 });
    });

    test('搜尋角色', async ({ page }) => {
        await page.locator('input[name="name"]').fill('admin');
        await page.getByRole('button', { name: '搜尋', exact: true }).click();
        await page.waitForLoadState('networkidle');
        await expect(page.getByText('admin').first()).toBeVisible();
    });

    test('編輯角色', async ({ page }) => {
        // 先搜尋找到角色
        await page.locator('input[name="name"]').fill(TEST_ROLE_NAME);
        await page.getByRole('button', { name: '搜尋', exact: true }).click();
        await page.waitForLoadState('networkidle');

        const row = page.getByRole('row').filter({ hasText: TEST_ROLE_NAME });
        await row.getByRole('button', { name: '編輯' }).click();
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();

        await dialog.getByLabel('備註', { exact: false }).fill('e2e 測試備註');
        await dialog.getByRole('button', { name: '確認' }).click();

        await page.waitForLoadState('networkidle');
        await expect(page.getByText(TEST_ROLE_NAME)).toBeVisible({ timeout: 5000 });
    });

    test('刪除角色', async ({ page }) => {
        // 先搜尋找到角色
        await page.locator('input[name="name"]').fill(TEST_ROLE_NAME);
        await page.getByRole('button', { name: '搜尋', exact: true }).click();
        await page.waitForLoadState('networkidle');

        const row = page.getByRole('row').filter({ hasText: TEST_ROLE_NAME });
        await row.getByRole('button', { name: '刪除' }).click();

        await expect(page.getByRole('dialog')).toBeVisible();
        await page.getByRole('dialog').getByRole('button', { name: '刪除' }).click();

        await page.waitForLoadState('networkidle');
        await expect(page.getByText(TEST_ROLE_NAME)).not.toBeVisible({ timeout: 5000 });
    });
});
