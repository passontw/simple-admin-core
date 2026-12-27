import types from 'constants/actionTypes';
import { signInAction, signOutAction, logoutAction } from '../authActions';

describe('authActions', () => {
  it('should create a SIGN_IN action with the given payload', () => {
    const payload = { username: 'admin', password: 'secret1' };

    expect(signInAction(payload)).toEqual({ type: types.SIGN_IN, payload });
  });

  it('should create a SIGN_OUT action', () => {
    expect(signOutAction()).toEqual({ type: types.SIGN_OUT });
  });

  it('should create a LOGOUT action', () => {
    expect(logoutAction()).toEqual({ type: types.LOGOUT });
  });
});
