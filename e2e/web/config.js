export const testAccount = {
  username: process.env.TEST_USERNAME || '',
  password: process.env.TEST_PASSWORD || '',
};

/** 產生符合後端「僅英數字」限制的唯一代碼，供測試資料命名 */
export const uniqueCode = (prefix) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
