import { runSaga } from 'redux-saga';
import * as SecureStore from 'expo-secure-store';
import * as api from '@/api';
import types from '../../constants/actionTypes';
import {
  SECURE_TOKEN_KEY,
  restoreSessionSaga,
  signInSaga,
  signOutSaga,
} from '../authSagas';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('@/api', () => {
  const actual = jest.requireActual('@/api');
  return { ...actual, login: jest.fn(), logout: jest.fn(), fetchMember: jest.fn() };
});

const member = { id: 1, username: 'u', nickname: 'n' };
const credentials = { username: 'u', password: 'p' };

const run = async (saga: (...args: any[]) => Generator, ...args: unknown[]) => {
  const dispatched: { type: string; payload?: any }[] = [];
  await runSaga({ dispatch: (action: { type: string; payload?: any }) => dispatched.push(action) }, saga, ...args).toPromise();
  return dispatched;
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('signInSaga', () => {
  it('成功時存 token 並以會員資料登入', async () => {
    (api.login as jest.Mock).mockResolvedValue({ userId: 1, token: 'tok', expire: 1 });
    (api.fetchMember as jest.Mock).mockResolvedValue(member);

    const dispatched = await run(signInSaga, { type: types.SIGN_IN, payload: credentials });

    expect(api.fetchMember).toHaveBeenCalledWith('tok');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(SECURE_TOKEN_KEY, 'tok');
    expect(dispatched).toEqual([
      { type: types.SIGN_IN_SUCCESS, payload: { isAuth: true, user: member } },
    ]);
  });

  it('後端錯誤顯示後端 msg 且不存 token', async () => {
    (api.login as jest.Mock).mockRejectedValue(new api.ApiError('帳號或密碼錯誤', 400));

    const dispatched = await run(signInSaga, { type: types.SIGN_IN, payload: credentials });

    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      { type: types.SIGN_IN_ERROR, payload: { message: '帳號或密碼錯誤' } },
    ]);
  });

  it('非 ApiError 顯示通用網路訊息', async () => {
    (api.login as jest.Mock).mockRejectedValue(new TypeError('boom'));

    const dispatched = await run(signInSaga, { type: types.SIGN_IN, payload: credentials });

    expect(dispatched[0].payload.message).toBe(api.NETWORK_ERROR_MESSAGE);
  });
});

describe('signOutSaga', () => {
  it('呼叫登出 API、清除 token 並登出', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('tok');
    (api.logout as jest.Mock).mockResolvedValue(undefined);

    const dispatched = await run(signOutSaga);

    expect(api.logout).toHaveBeenCalledWith('tok');
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(SECURE_TOKEN_KEY);
    expect(dispatched).toEqual([{ type: types.SIGN_OUT }]);
  });

  it('登出 API 失敗仍清除 token 並登出', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('tok');
    (api.logout as jest.Mock).mockRejectedValue(new api.ApiError('x', 500));

    const dispatched = await run(signOutSaga);

    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(SECURE_TOKEN_KEY);
    expect(dispatched).toEqual([{ type: types.SIGN_OUT }]);
  });
});

describe('restoreSessionSaga', () => {
  it('沒有 token 時登出', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);

    const dispatched = await run(restoreSessionSaga);

    expect(api.fetchMember).not.toHaveBeenCalled();
    expect(dispatched).toEqual([{ type: types.SIGN_OUT }]);
  });

  it('token 有效時更新會員資料', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('tok');
    (api.fetchMember as jest.Mock).mockResolvedValue(member);

    const dispatched = await run(restoreSessionSaga);

    expect(dispatched).toEqual([{ type: types.UPDATE_USER, payload: { user: member } }]);
  });

  it('401 時清除 token 並登出', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('tok');
    (api.fetchMember as jest.Mock).mockRejectedValue(new api.ApiError('無效', 401));

    const dispatched = await run(restoreSessionSaga);

    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(SECURE_TOKEN_KEY);
    expect(dispatched).toEqual([{ type: types.SIGN_OUT }]);
  });

  it('網路失敗時維持登入狀態', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('tok');
    (api.fetchMember as jest.Mock).mockRejectedValue(new api.ApiError('offline', 0));

    const dispatched = await run(restoreSessionSaga);

    expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
    expect(dispatched).toEqual([]);
  });
});
