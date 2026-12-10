import { call, put } from 'redux-saga/effects';

import types from '../constants/actionTypes';
import { dictionaryApi } from '../apis/dictionary';
import { createCrudSagas } from './createCrudSagas';

export const dictionarySagas = createCrudSagas('dictionary', dictionaryApi);

/** 找不到字典由頁面顯示提示，不另外跳訊息 */
export function* getDictionarySaga({ payload: { id } }) {
    try {
        const { data } = yield call(dictionaryApi.getById, id);
        yield put({ type: types.DICTIONARY_GET_SUCCESS, payload: data });
    } catch {
        yield put({ type: types.DICTIONARY_GET_ERROR });
    }
}
