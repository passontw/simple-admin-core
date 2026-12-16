import { put } from 'redux-saga/effects';

import types from '../constants/actionTypes';
import { notifyError, notifySuccess } from '../actions/notificationActions';
import { getSagaErrorMessage } from './sagaErrorHandler';

/**
 * 執行 api 呼叫並送出 _SUCCESS 或 _ERROR。
 * message 為成功訊息；after(response) 於成功後、onSuccess 之前執行。
 */
export function* requestSaga(type, effect, { message, after, onSuccess, onError } = {}) {
    try {
        const response = yield effect;
        yield put({ type: types[`${type}_SUCCESS`], payload: response?.data });
        if (message) yield put(notifySuccess(message));
        if (after) yield* after(response);
        onSuccess?.();
    } catch (error) {
        if (error.code === 16 || error.code === 7) {
            yield put({ type: types.LOGOUT_REQUEST });
            return;
        }
        const text = getSagaErrorMessage(error);
        yield put({ type: types[`${type}_ERROR`], payload: { message: text } });
        yield put(notifyError(text));
        onError?.();
    }
}
