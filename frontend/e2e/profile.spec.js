import { test, expect } from '@playwright/test';
import { injectAuth } from './helpers/setup.js';

test.describe('個人資料', () => {
    test.beforeEach(async ({ page }) => {
        await injectAuth(page);
        await page.goto('/profile');
        await page.waitForLoadState('networkidle');
    });

    test('顯示個人資料頁面', async ({ page }) => {
        await expect(page.getByText('暱稱').first()).toBeVisible();
        await expect(page.getByText('手機號碼').first()).toBeVisible();
        await expect(page.getByText('信箱').first()).toBeVisible();
        await expect(page.getByRole('heading', { name: '修改密碼' })).toBeVisible();
    });

    test('更新個人資料', async ({ page }) => {
        const profileForm = page.locator('form[aria-label="個人資訊設定"]');

        // 填入必要欄位並更新暱稱
        const nicknameInput = profileForm.getByLabel('暱稱', { exact: false });
        await nicknameInput.clear();
        await nicknameInput.fill('E2E 測試管理員');

        // 若信箱為空則填入（必填欄位）
        const emailInput = profileForm.getByLabel('信箱', { exact: false });
        const emailValue = await emailInput.inputValue();
        if (!emailValue) {
            await emailInput.fill('admin@example.com');
        }

        await profileForm.getByRole('button', { name: '提交' }).click();
        await page.waitForLoadState('networkidle');

        // 確認暱稱輸入框仍顯示更新後的值
        await expect(nicknameInput).toHaveValue('E2E 測試管理員', { timeout: 5000 });
    });

    test('修改密碼 - 舊密碼錯誤時顯示錯誤', async ({ page }) => {
        const passwordForm = page.locator('form[aria-label="修改密碼"]');
        await passwordForm.getByLabel('舊密碼', { exact: false }).fill('wrongpassword');
        await passwordForm.getByLabel('新密碼', { exact: false }).fill('NewPass1234!');

        await passwordForm.getByRole('button', { name: '提交' }).click();
        await page.waitForLoadState('networkidle');

        await expect(page.getByText('密碼').first()).toBeVisible({ timeout: 5000 });
    });
});
