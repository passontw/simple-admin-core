import types from 'constants/actionTypes';
import { testSaga } from 'redux-saga-test-plan';
import { loginResult, logoutRequest } from 'apis/auth';
import { signInSaga, logoutSaga } from '../authSagas';

const payload = { username: 'admin', password: 'secret1' };
const action = { type: types.SIGN_IN, payload };

describe('signInSaga', () => {
  it('should put SIGN_IN_SUCCESS with isAuth true and response data when api succeeds', () => {
    const data = { userId: 'uuid-1', token: 'token-1', expire: 1700000000 };

    testSaga(signInSaga, action)
      .next()
      .call(loginResult, payload)
      .next(data)
      .put({
        type: types.SIGN_IN_SUCCESS,
        payload: { isAuth: true, token: 'token-1', expire: 1700000000, user: { id: 'uuid-1' } },
      })
      .next()
      .isDone();
  });

  it('should put SIGN_IN_ERROR with mapped error message when api returns 401', () => {
    const error = { response: { status: 401, data: { code: 16, msg: 'invalid password' } } };

    testSaga(signInSaga, action)
      .next()
      .call(loginResult, payload)
      .throw(error)
      .put({
        type: types.SIGN_IN_ERROR,
        payload: { isAuth: false, message: '帳號或密碼錯誤' },
      })
      .next()
      .isDone();
  });

  it('should put SIGN_IN_ERROR with network error message when no response', () => {
    const error = {};

    testSaga(signInSaga, action)
      .next()
      .call(loginResult, payload)
      .throw(error)
      .put({
        type: types.SIGN_IN_ERROR,
        payload: { isAuth: false, message: '網路連線失敗，請確認網路狀態後再試' },
      })
      .next()
      .isDone();
  });
});

describe('logoutSaga', () => {
  it('should call logout api then sign out locally', () => {
    testSaga(logoutSaga)
      .next()
      .call(logoutRequest)
      .next()
      .put({ type: types.LOGOUT_SUCCESS })
      .next()
      .put({ type: types.SIGN_OUT })
      .next()
      .isDone();
  });

  it('should still sign out locally when logout api fails', () => {
    testSaga(logoutSaga)
      .next()
      .call(logoutRequest)
      .throw({ response: { status: 500 } })
      .put({ type: types.LOGOUT_ERROR, payload: { message: '伺服器發生錯誤，請稍後再試' } })
      .next()
      .put({ type: types.SIGN_OUT })
      .next()
      .isDone();
  });
});
