import { test, expect } from '@playwright/test';
import { createClient } from 'redis';

const API = 'http://localhost:9100';
const REDIS_URL = 'redis://:change_me_redis@127.0.0.1:6379/0';

async function getCaptchaWithAnswer() {
    const res = await fetch(`${API}/captcha`);
    const json = await res.json();
    const captchaId = json?.data?.captchaId;
    if (!captchaId) throw new Error('captchaId 取得失敗');

    const redis = createClient({ url: REDIS_URL });
    await redis.connect();
    const answer = await redis.get(`CAPTCHA:${captchaId}`);
    await redis.disconnect();
    return { captchaId, answer };
}

test.describe('登入', () => {
    test('成功登入後跳轉至儀表板', async ({ page }) => {
        const { captchaId, answer } = await getCaptchaWithAnswer();

        await page.goto('/login');
        await page.locator('img[alt="驗證碼"]').waitFor({ state: 'visible' });

        // 攔截登入 request 注入正確 captchaId
        await page.route('**/user/login', async (route) => {
            const body = JSON.parse(route.request().postData() || '{}');
            body.captchaId = captchaId;
            await route.continue({ postData: JSON.stringify(body) });
        });

        await page.fill('input[name="username"]', 'admin');
        await page.fill('input[name="password"]', 'simple-admin');
        await page.fill('input[name="captcha"]', answer);
        await page.click('button[type="submit"]');

        await page.waitForURL('**/dashboard', { timeout: 10000 });
        await expect(page).toHaveURL(/\/dashboard/);
    });

    test('密碼錯誤顯示錯誤訊息', async ({ page }) => {
        const { captchaId, answer } = await getCaptchaWithAnswer();

        await page.goto('/login');
        await page.locator('img[alt="驗證碼"]').waitFor({ state: 'visible' });

        await page.route('**/user/login', async (route) => {
            const body = JSON.parse(route.request().postData() || '{}');
            body.captchaId = captchaId;
            await route.continue({ postData: JSON.stringify(body) });
        });

        await page.fill('input[name="username"]', 'admin');
        await page.fill('input[name="password"]', 'wrongpassword');
        await page.fill('input[name="captcha"]', answer);
        await page.click('button[type="submit"]');

        await expect(page.locator('[role="alert"]')).toBeVisible({ timeout: 5000 });
        await expect(page).toHaveURL(/\/login/);
    });

    test('驗證碼錯誤顯示錯誤訊息', async ({ page }) => {
        await page.goto('/login');
        await page.locator('img[alt="驗證碼"]').waitFor({ state: 'visible' });

        await page.fill('input[name="username"]', 'admin');
        await page.fill('input[name="password"]', 'simple-admin');
        await page.fill('input[name="captcha"]', 'wrongcode');
        await page.click('button[type="submit"]');

        await expect(page.locator('[role="alert"]')).toBeVisible({ timeout: 5000 });
        await expect(page).toHaveURL(/\/login/);
    });

    test('未登入時存取保護頁面跳轉至登入頁', async ({ page }) => {
        await page.goto('/dashboard');
        await expect(page).toHaveURL(/\/login/);
    });
});
