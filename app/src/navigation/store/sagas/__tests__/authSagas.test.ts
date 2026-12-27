import { testSaga } from 'redux-saga-test-plan';
import * as SecureStore from 'expo-secure-store';
import * as api from '@/api';
import types from '../../constants/actionTypes';
import {
  SECURE_TOKEN_KEY,
  restoreSessionSaga,
  signInSaga,
  signOutSaga,
} from '../authSagas';

const member: api.Member = { id: '1', username: 'u', nickname: 'n' };
const credentials: api.LoginCredentials = { username: 'u', password: 'p' };
const action = { type: types.SIGN_IN, payload: credentials };

describe('signInSaga', () => {
  it('成功時存 token 並以會員資料登入', () => {
    testSaga(signInSaga, action)
      .next()
      .call(api.login, credentials)
      .next({ userId: 1, token: 'tok', expire: 1 })
      .call(api.fetchMember, 'tok')
      .next(member)
      .call([SecureStore, SecureStore.setItemAsync], SECURE_TOKEN_KEY, 'tok')
      .next()
      .put({ type: types.SIGN_IN_SUCCESS, payload: { isAuth: true, user: member } })
      .next()
      .isDone();
  });

  it('後端錯誤顯示後端 msg 且不存 token', () => {
    testSaga(signInSaga, action)
      .next()
      .call(api.login, credentials)
      .throw(new api.ApiError('帳號或密碼錯誤', 400))
      .put({ type: types.SIGN_IN_ERROR, payload: { message: '帳號或密碼錯誤' } })
      .next()
      .isDone();
  });

  it('非 ApiError 顯示通用網路訊息', () => {
    testSaga(signInSaga, action)
      .next()
      .call(api.login, credentials)
      .throw(new TypeError('boom'))
      .put({ type: types.SIGN_IN_ERROR, payload: { message: api.NETWORK_ERROR_MESSAGE } })
      .next()
      .isDone();
  });
});

describe('signOutSaga', () => {
  it('呼叫登出 API、清除 token 並登出', () => {
    testSaga(signOutSaga)
      .next()
      .call([SecureStore, SecureStore.getItemAsync], SECURE_TOKEN_KEY)
      .next('tok')
      .call(api.logout, 'tok')
      .next()
      .call([SecureStore, SecureStore.deleteItemAsync], SECURE_TOKEN_KEY)
      .next()
      .put({ type: types.SIGN_OUT })
      .next()
      .isDone();
  });

  it('登出 API 失敗仍清除 token 並登出', () => {
    testSaga(signOutSaga)
      .next()
      .call([SecureStore, SecureStore.getItemAsync], SECURE_TOKEN_KEY)
      .next('tok')
      .call(api.logout, 'tok')
      .throw(new api.ApiError('x', 500))
      .call([SecureStore, SecureStore.deleteItemAsync], SECURE_TOKEN_KEY)
      .next()
      .put({ type: types.SIGN_OUT })
      .next()
      .isDone();
  });

  it('沒有 token 時直接清除並登出', () => {
    testSaga(signOutSaga)
      .next()
      .call([SecureStore, SecureStore.getItemAsync], SECURE_TOKEN_KEY)
      .next(null)
      .call([SecureStore, SecureStore.deleteItemAsync], SECURE_TOKEN_KEY)
      .next()
      .put({ type: types.SIGN_OUT })
      .next()
      .isDone();
  });
});

describe('restoreSessionSaga', () => {
  it('沒有 token 時登出', () => {
    testSaga(restoreSessionSaga)
      .next()
      .call([SecureStore, SecureStore.getItemAsync], SECURE_TOKEN_KEY)
      .next(null)
      .put({ type: types.SIGN_OUT })
      .next()
      .isDone();
  });

  it('token 有效時更新會員資料', () => {
    testSaga(restoreSessionSaga)
      .next()
      .call([SecureStore, SecureStore.getItemAsync], SECURE_TOKEN_KEY)
      .next('tok')
      .call(api.fetchMember, 'tok')
      .next(member)
      .put({ type: types.UPDATE_USER, payload: { user: member } })
      .next()
      .isDone();
  });

  it('401 時清除 token 並登出', () => {
    testSaga(restoreSessionSaga)
      .next()
      .call([SecureStore, SecureStore.getItemAsync], SECURE_TOKEN_KEY)
      .next('tok')
      .call(api.fetchMember, 'tok')
      .throw(new api.ApiError('無效', 401))
      .call([SecureStore, SecureStore.deleteItemAsync], SECURE_TOKEN_KEY)
      .next()
      .put({ type: types.SIGN_OUT })
      .next()
      .isDone();
  });

  it('網路失敗時維持登入狀態', () => {
    testSaga(restoreSessionSaga)
      .next()
      .call([SecureStore, SecureStore.getItemAsync], SECURE_TOKEN_KEY)
      .next('tok')
      .call(api.fetchMember, 'tok')
      .throw(new api.ApiError('offline', 0))
      .isDone();
  });
});
