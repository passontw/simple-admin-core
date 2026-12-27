import { statusLabel } from '../status';

describe('statusLabel', () => {
  it('should return 啟用 when status is undefined', () => {
    expect(statusLabel(undefined)).toBe('啟用');
  });

  it('should return 啟用 when status is null', () => {
    expect(statusLabel(null)).toBe('啟用');
  });

  it('should return 啟用 when status is 1', () => {
    expect(statusLabel(1)).toBe('啟用');
  });

  it('should return 停用 for any other status value', () => {
    expect(statusLabel(0)).toBe('停用');
    expect(statusLabel(2)).toBe('停用');
  });
});
