import { call, put, select } from 'redux-saga/effects';

import types from '../constants/actionTypes';
import { authApi } from '../apis/auth';
import { notifyError, notifySuccess } from '../actions/notificationActions';
import { requestSaga } from './requestSaga';
import { getSagaErrorMessage } from './sagaErrorHandler';

const SEND_TARGETS = {
    phone: { label: '手機號碼', send: authApi.getSmsCaptcha },
    email: { label: '電子信箱', send: authApi.getEmailCaptcha }
};

export function* signInSaga({ payload: { mode, values } }) {
    try {
        const scope = yield select((state) => state.app.scope);
        const { data } = yield call(authApi.login, mode, values);
        yield put({ type: types.SIGN_IN_TOKEN, payload: { token: data.token, scope, company: values.companyName } });
        const info = yield call(authApi.getUserInfo);
        yield put({ type: types.SIGN_IN_SUCCESS, payload: info.data });
    } catch (error) {
        yield put({ type: types.SIGN_IN_ERROR, payload: { message: getSagaErrorMessage(error) } });
    }
}

export function* logoutSaga() {
    try {
        yield call(authApi.logout);
    } finally {
        yield put({ type: types.SIGN_OUT });
    }
}

export function* getUserInfoSaga() {
    yield* requestSaga('USER_INFO_GET', call(authApi.getUserInfo));
}

export function* getLoginHintsSaga() {
    yield* requestSaga('LOGIN_HINTS_GET', call(authApi.getLoginHints));
}

export function* signUpSaga({ payload: { mode, values, ...callbacks } }) {
    yield* requestSaga('SIGN_UP', call(authApi.register, mode, values), { message: '註冊成功，請登入', ...callbacks });
}

export function* resetPasswordSaga({ payload: { mode, values, ...callbacks } }) {
    yield* requestSaga('RESET_PASSWORD', call(authApi.resetPassword, mode, values), { message: '密碼已重設，請重新登入', ...callbacks });
}

export function* sendCaptchaSaga({ payload: { mode, target } }) {
    const { label, send } = SEND_TARGETS[mode];
    if (!target) {
        yield put(notifyError(`請先輸入${label}`));
        return;
    }
    yield* requestSaga('SEND_CAPTCHA', call(send, target), {
        *after(response) {
            yield put(notifySuccess(response.msg));
        }
    });
}

/** 密碼錯誤顯示在鎖定畫面內，不跳訊息 */
export function* unlockSaga({ payload: { password } }) {
    try {
        yield call(authApi.verifyPassword, password);
        yield put({ type: types.UNLOCK_SUCCESS });
    } catch (error) {
        yield put({ type: types.UNLOCK_ERROR, payload: { message: getSagaErrorMessage(error) } });
    }
}
