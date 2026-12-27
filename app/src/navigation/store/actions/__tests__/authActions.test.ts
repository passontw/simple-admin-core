import types from '../../constants/actionTypes';
import { signInAction, signOutAction } from '../authActions';

describe('authActions', () => {
  it('signInAction 以帳密建立 SIGN_IN action', () => {
    const credentials = { username: 'u', password: 'p' };

    expect(signInAction(credentials)).toEqual({ type: types.SIGN_IN, payload: credentials });
  });

  it('signOutAction 建立 SIGN_OUT_REQUEST action', () => {
    expect(signOutAction()).toEqual({ type: types.SIGN_OUT_REQUEST });
  });
});
