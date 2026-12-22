/**
 * 透過 API 取得驗證碼再登入，回傳已登入的 page
 */
export async function loginAs(page, username = 'admin', password = 'Simple1234') {
    await page.goto('/login');

    // 取得驗證碼 ID（前端登入時自動 fetch，等圖片出現）
    const captchaImg = page.locator('img[alt="驗證碼"]');
    await captchaImg.waitFor({ state: 'visible' });

    // 直接呼叫 API 取得驗證碼答案（開發環境 captcha answer）
    const BASE = 'http://localhost:9100';
    const captchaRes = await page.evaluate(async (base) => {
        const r = await fetch(`${base}/core/captcha`);
        return r.json();
    }, BASE);

    const captchaId = captchaRes?.data?.captchaId ?? '';
    const captchaAnswer = captchaRes?.data?.captchaAnswer ?? '';

    await page.fill('input[name="username"]', username);
    await page.fill('input[name="password"]', password);
    await page.fill('input[name="captcha"]', captchaAnswer);
    await page.evaluate((id) => {
        window.__e2e_captchaId = id;
    }, captchaId);

    // 攔截 signIn 請求，注入正確 captchaId
    await page.route('**/core/base/login', async (route) => {
        const body = JSON.parse(route.request().postData() || '{}');
        body.captchaId = captchaId;
        await route.continue({ postData: JSON.stringify(body) });
    });

    await page.click('button[type="submit"]');
    await page.waitForURL('**/', { waitUntil: 'networkidle' });
}
