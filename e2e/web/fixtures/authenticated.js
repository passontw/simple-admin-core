import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../page-objects/LoginPage.js';
import { testAccount } from '../config.js';

export const test = base.extend({
  authedPage: async ({ page }, use, testInfo) => {
    const { username, password } = testAccount;
    testInfo.skip(!username || !password, '未設定 TEST_USERNAME / TEST_PASSWORD');

    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(username, password);
    await expect(page).not.toHaveURL(/\/login/);
    await use(page);
  },
});

export { expect };
