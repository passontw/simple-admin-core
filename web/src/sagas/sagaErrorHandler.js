const HTTP_ERROR_MESSAGES = {
  400: '請求格式錯誤，請確認輸入資料',
  401: '帳號或密碼錯誤',
  403: '沒有權限執行此操作',
  404: '找不到相關資料',
  409: '資料已存在或發生衝突',
  422: '資料驗證失敗，請確認輸入內容',
  429: '請求過於頻繁，請稍後再試',
  500: '伺服器發生錯誤，請稍後再試',
  503: '服務暫時無法使用，請稍後再試',
};

const SERVER_MESSAGE_STATUSES = [400, 409];

export const getSagaErrorMessage = (error) => {
  if (!error.response) {
    return '網路連線失敗，請確認網路狀態後再試';
  }
  const { status, data } = error.response;
  if (SERVER_MESSAGE_STATUSES.includes(status) && typeof data?.msg === 'string' && data.msg) {
    return data.msg;
  }
  return HTTP_ERROR_MESSAGES[status] ?? '操作失敗，請稍後再試';
};
