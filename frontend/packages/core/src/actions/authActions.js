import types from '../constants/actionTypes';

export const signIn = (mode, values) => ({ type: types.SIGN_IN, payload: { mode, values } });
export const logout = () => ({ type: types.LOGOUT_REQUEST });
export const refreshUser = () => ({ type: types.USER_INFO_GET });
export const lock = () => ({ type: types.LOCK });
export const unlock = (password) => ({ type: types.UNLOCK, payload: { password } });
export const rememberAccount = (account) => ({ type: types.ACCOUNT_REMEMBER, payload: account });
export const loadLoginHints = () => ({ type: types.LOGIN_HINTS_GET });

/** payload: { mode, values, onSuccess, onError } */
export const signUp = (payload) => ({ type: types.SIGN_UP, payload });
export const resetPassword = (payload) => ({ type: types.RESET_PASSWORD, payload });

export const sendCaptcha = (mode, target) => ({ type: types.SEND_CAPTCHA, payload: { mode, target } });
