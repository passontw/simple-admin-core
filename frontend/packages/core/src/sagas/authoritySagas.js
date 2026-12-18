import { all, call, put } from 'redux-saga/effects';

import { apiApi } from '../apis/api';
import { authorityApi } from '../apis/authority';
import { requestSaga } from './requestSaga';
import types from '../constants/actionTypes';

export function* getAuthoritySaga({ payload: { owner, kind, id, onError } }) {
    try {
        const [rowsRes, valueRes] = yield all([
            call(apiApi.list),
            call(authorityApi.getApis, owner, id)
        ]);
        yield put({
            type: types.AUTHORITY_GET_SUCCESS,
            payload: { rows: rowsRes.data, value: valueRes.data }
        });
    } catch (error) {
        yield put({ type: types.AUTHORITY_GET_ERROR, payload: { message: error.message } });
        onError?.();
    }
}

export function* saveAuthoritySaga({ payload: { owner, kind, id, values, onSuccess } }) {
    yield* requestSaga(
        'AUTHORITY_SAVE',
        call(authorityApi.saveApis, owner, id, values),
        { message: '授權已更新', onSuccess }
    );
}
