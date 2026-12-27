import { getServer } from '../index';
import { setupInterceptors } from '../interceptors';

describe('setupInterceptors', () => {
  it('should attach the bearer token to requests when a token exists', () => {
    const dispatch = vi.fn();
    const state = { auth: { token: 'token-1' } };
    setupInterceptors({ dispatch, getState: () => state });

    const server = getServer();
    const requestHandler = server.interceptors.request.handlers.at(-1).fulfilled;

    expect(requestHandler({ headers: {} }).headers.Authorization).toBe('Bearer token-1');
  });

  it('should not attach an Authorization header when there is no token', () => {
    const dispatch = vi.fn();
    const state = { auth: { token: '' } };
    setupInterceptors({ dispatch, getState: () => state });

    const server = getServer();
    const requestHandler = server.interceptors.request.handlers.at(-1).fulfilled;

    expect(requestHandler({ headers: {} }).headers.Authorization).toBeUndefined();
  });

  it('should dispatch SIGN_OUT and reject when the response status is 401', async () => {
    const dispatch = vi.fn();
    const state = { auth: { token: 'token-1' } };
    setupInterceptors({ dispatch, getState: () => state });

    const server = getServer();
    const rejected = server.interceptors.response.handlers.at(-1).rejected;

    const error = { response: { status: 401 } };
    await expect(rejected(error)).rejects.toBe(error);
    expect(dispatch).toHaveBeenCalledWith({ type: 'SIGN_OUT' });
  });

  it('should reject without dispatching SIGN_OUT for non-401 errors', async () => {
    const dispatch = vi.fn();
    const state = { auth: { token: 'token-1' } };
    setupInterceptors({ dispatch, getState: () => state });

    const server = getServer();
    const rejected = server.interceptors.response.handlers.at(-1).rejected;

    const error = { response: { status: 500 } };
    await expect(rejected(error)).rejects.toBe(error);
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('should fulfill the response interceptor by returning the response unchanged', () => {
    const dispatch = vi.fn();
    const state = { auth: { token: 'token-1' } };
    setupInterceptors({ dispatch, getState: () => state });

    const server = getServer();
    const fulfilled = server.interceptors.response.handlers.at(-1).fulfilled;
    const response = { data: 'ok' };

    expect(fulfilled(response)).toBe(response);
  });
});
