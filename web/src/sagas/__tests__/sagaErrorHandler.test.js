import { getSagaErrorMessage } from '../sagaErrorHandler';

describe('getSagaErrorMessage', () => {
  it('should return the network message when there is no response', () => {
    expect(getSagaErrorMessage({})).toBe('網路連線失敗，請確認網路狀態後再試');
  });

  it('should use the server msg for 400 and 409', () => {
    expect(getSagaErrorMessage({ response: { status: 400, data: { code: 3, msg: '欄位錯誤' } } })).toBe('欄位錯誤');
    expect(getSagaErrorMessage({ response: { status: 409, data: { code: 6, msg: '帳號已存在' } } })).toBe('帳號已存在');
  });

  it('should fall back to the status message when 400 has no msg', () => {
    expect(getSagaErrorMessage({ response: { status: 400, data: {} } })).toBe('請求格式錯誤，請確認輸入資料');
  });

  it('should hide the server msg for 500', () => {
    expect(getSagaErrorMessage({ response: { status: 500, data: { code: 2, msg: 'sql error' } } })).toBe(
      '伺服器發生錯誤，請稍後再試',
    );
  });

  it('should return the default message for unknown status', () => {
    expect(getSagaErrorMessage({ response: { status: 418 } })).toBe('操作失敗，請稍後再試');
  });
});
