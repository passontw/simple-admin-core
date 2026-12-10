import { all, call } from 'redux-saga/effects';

import { authorityApi } from '../apis/authority';
import { endpointApi } from '../apis/endpoint';
import { menuApi } from '../apis/menu';
import { requestSaga } from './requestSaga';

const KINDS = {
    menu: { list: menuApi.list, get: authorityApi.getMenuIds, save: authorityApi.saveMenuIds },
    api: { list: endpointApi.list, get: authorityApi.getApis, save: authorityApi.saveApis }
};

/** rows 為全部菜單或接口，value 為已授權的項目 */
function* loadSelection(owner, kind, id) {
    const { list, get } = KINDS[kind];
    const [rows, saved] = yield all([call(list), call(get, owner, id)]);
    return { data: { rows: rows.data.data, value: saved.data } };
}

export function* getAuthoritySaga({ payload: { owner, kind, id, onError } }) {
    yield* requestSaga('AUTHORITY_GET', call(loadSelection, owner, kind, id), { onError });
}

export function* saveAuthoritySaga({ payload: { owner, kind, id, values, onSuccess } }) {
    yield* requestSaga('AUTHORITY_SAVE', call(KINDS[kind].save, owner, id, values), { message: '權限已儲存', onSuccess });
}
