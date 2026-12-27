import { call } from 'redux-saga/effects';
import { expectSaga } from 'redux-saga-test-plan';
import types from 'constants/actionTypes';
import { loginResult } from 'apis/auth';
import { signInSaga } from 'sagas/authSagas';
import authReducer from '../authReducer';
import initialState from '../initialState';

describe('authReducer', () => {
  it('should return the initial auth state', () => {
    expect(authReducer(undefined, { type: '@@INIT' })).toEqual(initialState.auth);
  });

  it('should merge payload into state when sign in success', () => {
    const payload = { isAuth: true, token: 'token-1', user: { id: 1 } };

    expect(authReducer(initialState.auth, { type: types.SIGN_IN_SUCCESS, payload })).toEqual({
      isAuth: true,
      token: 'token-1',
      user: { id: 1 },
      errorMessage: '',
    });
  });

  it('should clear auth state when sign in error', () => {
    const signedIn = { isAuth: true, token: 'token-1', user: { id: 1 } };

    expect(authReducer(signedIn, { type: types.SIGN_IN_ERROR, payload: { message: 'failed' } })).toEqual({
      isAuth: false,
      token: '',
      user: {},
      errorMessage: 'failed',
    });
  });

  it('should default token and user when sign in success payload omits them', () => {
    expect(authReducer(initialState.auth, { type: types.SIGN_IN_SUCCESS, payload: { isAuth: true } })).toEqual({
      isAuth: true,
      token: '',
      user: {},
      errorMessage: '',
    });
  });

  it('should default the error message when sign in error payload has no message', () => {
    const signedIn = { isAuth: true, token: 'token-1', user: { id: 1 } };

    expect(authReducer(signedIn, { type: types.SIGN_IN_ERROR, payload: undefined })).toEqual({
      isAuth: false,
      token: '',
      user: {},
      errorMessage: '',
    });
  });

  it('should clear auth state when sign out', () => {
    const signedIn = { isAuth: true, token: 'token-1', user: { id: 1 }, errorMessage: '' };

    expect(authReducer(signedIn, { type: types.SIGN_OUT })).toEqual(initialState.auth);
  });

  it('should set isAuth true when signInSaga succeeds', () => {
    const payload = { username: 'admin', password: 'secret1' };
    const data = { userId: 'uuid-1', token: 'token-1', expire: 1700000000 };

    return expectSaga(signInSaga, { type: types.SIGN_IN, payload })
      .provide([[call(loginResult, payload), data]])
      .withReducer(authReducer)
      .hasFinalState({ isAuth: true, token: 'token-1', user: { id: 'uuid-1' }, errorMessage: '' })
      .run();
  });
});
