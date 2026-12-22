import { createClient } from 'redis';
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const API = 'http://localhost:9100';
const REDIS_URL = 'redis://:change_me_redis@127.0.0.1:6379/0';
const __dirname = dirname(fileURLToPath(import.meta.url));

async function getCaptchaWithAnswer() {
    const res = await fetch(`${API}/captcha`);
    const json = await res.json();
    const captchaId = json?.data?.captchaId;
    if (!captchaId) throw new Error('captchaId 取得失敗');

    const redis = createClient({ url: REDIS_URL });
    await redis.connect();
    const answer = await redis.get(`CAPTCHA:${captchaId}`);
    await redis.disconnect();
    if (!answer) throw new Error(`Redis 無法取得 captcha answer，key=CAPTCHA:${captchaId}`);
    return { captchaId, answer };
}

async function loginApi(username, password) {
    const { captchaId, answer } = await getCaptchaWithAnswer();
    const loginRes = await fetch(`${API}/user/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, captchaId, captcha: answer })
    });
    const loginJson = await loginRes.json();
    if (loginJson.code !== 0) throw new Error(`登入失敗: ${loginJson.msg}`);
    const token = loginJson.data.token;

    const infoRes = await fetch(`${API}/user/info`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    const infoJson = await infoRes.json();
    return { token, user: infoJson.data };
}

export default async function globalSetup() {
    const { token, user } = await loginApi('admin', 'simple-admin');
    const authState = { token, user, scope: 'tenant' };
    writeFileSync(join(__dirname, 'auth-state.json'), JSON.stringify(authState));
}
