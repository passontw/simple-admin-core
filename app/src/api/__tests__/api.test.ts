import { ApiError, NETWORK_ERROR_MESSAGE, fetchMember, login, logout } from '@/api';

const mockFetch = jest.fn();

beforeEach(() => {
  mockFetch.mockReset();
  globalThis.fetch = mockFetch as unknown as typeof fetch;
});

const respond = (status: number, body: unknown) =>
  mockFetch.mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });

describe('api', () => {
  it('login 以 POST 送出帳密並回傳 data', async () => {
    respond(200, { code: 0, msg: 'ok', data: { userId: 1, token: 't', expire: 123 } });

    const result = await login({ username: 'u', password: 'p' });

    expect(result).toEqual({ userId: 1, token: 't', expire: 123 });
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toMatch(/\/app\/auth\/login$/);
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({ username: 'u', password: 'p' });
    expect(init.headers.Authorization).toBeUndefined();
  });

  it('fetchMember 帶 Bearer token', async () => {
    respond(200, { code: 0, data: { id: 1, username: 'u', nickname: 'n' } });

    await expect(fetchMember('tok')).resolves.toEqual({ id: 1, username: 'u', nickname: 'n' });
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toMatch(/\/app\/member\/me$/);
    expect(init.method).toBe('GET');
    expect(init.headers.Authorization).toBe('Bearer tok');
  });

  it('logout 以 POST 帶 Bearer token', async () => {
    respond(200, { code: 0, msg: 'ok' });

    await expect(logout('tok')).resolves.toBeUndefined();
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toMatch(/\/app\/auth\/logout$/);
    expect(init.headers.Authorization).toBe('Bearer tok');
  });

  it('後端錯誤丟出含 msg 與 HTTP 狀態的 ApiError', async () => {
    respond(400, { code: 3, msg: '帳號或密碼錯誤' });

    await expect(login({ username: 'u', password: 'x' })).rejects.toMatchObject({
      name: 'ApiError',
      message: '帳號或密碼錯誤',
      status: 400,
    });
  });

  it('網路失敗丟出通用訊息', async () => {
    mockFetch.mockRejectedValue(new TypeError('Network request failed'));

    const error = await login({ username: 'u', password: 'p' }).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe(NETWORK_ERROR_MESSAGE);
    expect(error.status).toBe(0);
  });
});
