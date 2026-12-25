import {put, call} from 'redux-saga/effects';
import types from 'constants/actionTypes';
import {loginResult, logoutRequest} from 'apis/auth';
import {signOutAction} from 'actions/authActions';
import {getSagaErrorMessage} from './sagaErrorHandler';

const okSignIn = ({userId, token, expire}) => {
  return {
    type: types.SIGN_IN_SUCCESS,
    payload: {
      isAuth: true,
      token,
      expire,
      user: {id: userId},
    },
  };
};

const errSignIn = (message) => {
  return {
    type: types.SIGN_IN_ERROR,
    payload: {
      isAuth: false,
      message,
    },
  };
};

export function* signInSaga({payload = {}}) {
  try {
    const data = yield call(loginResult, payload);
    yield put(okSignIn(data));
  } catch (error) {
    yield put(errSignIn(getSagaErrorMessage(error)));
  }
}

/** 通知後端登出；無論成功與否，前端都清除登入狀態 */
export function* logoutSaga() {
  try {
    yield call(logoutRequest);
    yield put({type: types.LOGOUT_SUCCESS});
  } catch (error) {
    yield put({type: types.LOGOUT_ERROR, payload: {message: getSagaErrorMessage(error)}});
  }
  yield put(signOutAction());
}
