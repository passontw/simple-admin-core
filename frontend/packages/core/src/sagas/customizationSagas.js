import { call, put, select } from 'redux-saga/effects';

import { logout } from '../actions/authActions';
import { changeCustomization } from '../actions/customizationActions';
import { notifyError, notifySuccess } from '../actions/notificationActions';
import initialState from '../reducers/initialState';

export function* copyCustomizationSaga() {
    try {
        const customization = yield select((state) => state.customization);
        yield call([navigator.clipboard, 'writeText'], JSON.stringify(customization, null, 2));
        yield put(notifySuccess('偏好設定已複製'));
    } catch {
        yield put(notifyError('無法存取剪貼簿'));
    }
}

export function* clearCacheSaga() {
    yield put(changeCustomization(initialState.customization));
    yield put(logout());
}
