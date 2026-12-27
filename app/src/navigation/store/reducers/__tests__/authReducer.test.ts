import types from '../../constants/actionTypes';
import authReducer from '../authReducer';
import initialState from '../initialState';

describe('authReducer', () => {
  it('無對應 action 時回傳預設 initial state', () => {
    expect(authReducer(undefined, { type: '@@INIT' })).toEqual(initialState.auth);
  });

  it('SIGN_IN_SUCCESS 合併 payload 並設定 isAuth 為 true', () => {
    const user = { id: 1, username: 'u', nickname: 'n' };
    const state = authReducer(initialState.auth, {
      type: types.SIGN_IN_SUCCESS,
      payload: { user },
    });

    expect(state).toEqual({ ...initialState.auth, user, isAuth: true });
  });

  it('UPDATE_USER 只更新 user 欄位', () => {
    const signedIn = { ...initialState.auth, isAuth: true, message: 'x' };
    const user = { id: 2, username: 'u2', nickname: 'n2' };

    const state = authReducer(signedIn, { type: types.UPDATE_USER, payload: { user } });

    expect(state).toEqual({ ...signedIn, user });
  });

  it('SIGN_IN 重置為 initial state', () => {
    const dirty = { isAuth: true, user: { id: 1 }, message: 'err' };

    const state = authReducer(dirty as any, { type: types.SIGN_IN });

    expect(state).toEqual(initialState.auth);
  });

  it('SIGN_OUT 重置為 initial state', () => {
    const dirty = { isAuth: true, user: { id: 1 }, message: 'err' };

    const state = authReducer(dirty as any, { type: types.SIGN_OUT });

    expect(state).toEqual(initialState.auth);
  });

  it('SIGN_IN_ERROR 重置並帶入錯誤訊息', () => {
    const dirty = { isAuth: true, user: { id: 1 }, message: '' };

    const state = authReducer(dirty as any, {
      type: types.SIGN_IN_ERROR,
      payload: { message: '帳號或密碼錯誤' },
    });

    expect(state).toEqual({ ...initialState.auth, message: '帳號或密碼錯誤' });
  });

  it('SIGN_IN_ERROR 沒有 payload 時 message 為空字串', () => {
    const state = authReducer(initialState.auth, { type: types.SIGN_IN_ERROR });

    expect(state).toEqual({ ...initialState.auth, message: '' });
  });
});
