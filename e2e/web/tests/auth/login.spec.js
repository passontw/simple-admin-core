import { test, expect } from '@playwright/test';
import { LoginPage } from '../../page-objects/LoginPage.js';
import { testAccount } from '../../config.js';

test.describe('登入流程', () => {
  test('顯示登入頁面', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await expect(page).toHaveURL(/\/login/);
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.submitButton).toBeVisible();
  });

  test('必填欄位驗證', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.submitButton.click();
    await expect(page.getByText('帳號為必填')).toBeVisible();
    await expect(page.getByText('密碼為必填')).toBeVisible();
  });

  test('帳號格式驗證', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login('bad name!', 'somepassword');
    await expect(page.getByText('帳號僅能包含英數字，最多 20 個字元')).toBeVisible();
  });

  test('錯誤的帳號密碼無法登入並顯示錯誤訊息', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    const [response] = await Promise.all([
      page.waitForResponse((res) => res.url().endsWith('/user/login') && res.request().method() === 'POST'),
      loginPage.login('e2enouser', 'wrong-password-for-e2e'),
    ]);
    expect(response.ok()).toBe(false);
    await expect(page).toHaveURL(/\/login/);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.submitButton).toBeEnabled();
  });

  test('以有效帳號登入成功並進入儀表板', async ({ page }, testInfo) => {
    const { username, password } = testAccount;
    testInfo.skip(!username || !password, '未設定 TEST_USERNAME / TEST_PASSWORD');

    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(username, password);
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.getByRole('heading', { name: '儀表板' })).toBeVisible();
  });
});
