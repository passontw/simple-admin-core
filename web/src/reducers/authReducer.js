import types from "constants/actionTypes";
import initialState from "./initialState";

const loginSuccess = (auth, payload) => ({
  ...auth,
  isAuth: payload.isAuth,
  token: payload.token ?? '',
  user: payload.user ?? {},
  errorMessage: '',
});

export default function reducer(
  auth = { ...initialState.auth },
  { type, payload }
) {
  switch (type) {
    case types.SIGN_IN_SUCCESS:
      return loginSuccess(auth, payload);
    case types.SIGN_IN_ERROR:
      return { ...auth, isAuth: false, token: '', user: {}, errorMessage: payload?.message ?? '' };
    case types.SIGN_IN:
    case types.SIGN_OUT:
      return { ...auth, isAuth: false, token: '', user: {}, errorMessage: '' };
    default:
      return auth;
  }
}
