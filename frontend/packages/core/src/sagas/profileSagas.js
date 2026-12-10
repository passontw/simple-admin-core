import { call, put } from 'redux-saga/effects';

import { authApi } from '../apis/auth';
import { refreshUser } from '../actions/authActions';
import { requestSaga } from './requestSaga';

export function* getProfileSaga() {
    yield* requestSaga('PROFILE_GET', call(authApi.getProfile));
}

export function* updateProfileSaga({ payload: { values, ...callbacks } }) {
    yield* requestSaga('PROFILE_UPDATE', call(authApi.updateProfile, values), {
        message: '個人資訊已更新',
        *after() {
            yield put(refreshUser());
        },
        ...callbacks
    });
}

export function* changePasswordSaga({ payload: { values, ...callbacks } }) {
    yield* requestSaga('PASSWORD_CHANGE', call(authApi.changePassword, values), { message: '密碼已更新', ...callbacks });
}

function* copyTokenToClipboard() {
    const { data } = yield call(authApi.accessToken);
    yield call([navigator.clipboard, 'writeText'], data.token);
}

export function* copyAccessTokenSaga({ payload }) {
    yield* requestSaga('ACCESS_TOKEN_COPY', call(copyTokenToClipboard), { message: '令牌已複製', ...payload });
}
