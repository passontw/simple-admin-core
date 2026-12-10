import { call, put, select } from 'redux-saga/effects';

import { CRUD_DOMAINS } from '../constants/actionTypes';
import { createCrudActions } from '../actions/createCrudActions';
import { requestSaga } from './requestSaga';

/** refreshOptions: 資料異動後一併重新載入下拉選項 */
export const createCrudSagas = (key, api, { refreshOptions = false } = {}) => {
    const domain = CRUD_DOMAINS[key];
    const actions = createCrudActions(key);

    /** 資料異動後以目前的查詢條件重新取得清單 */
    function* refresh() {
        const query = yield select((state) => state[key].query);
        if (query) yield put(actions.list(query));
        if (refreshOptions) yield put(actions.loadOptions());
    }

    function* list({ payload }) {
        yield* requestSaga(`${domain}_LIST`, call(api.list, payload));
    }

    function* options() {
        yield* requestSaga(`${domain}_OPTIONS`, call(api.list));
    }

    const mutation = (operation, request, defaultMessage, argument) =>
        function* mutate({ payload }) {
            const { message = defaultMessage, onSuccess, onError } = payload;
            yield* requestSaga(`${domain}_${operation}`, call(request, argument(payload)), { message, after: refresh, onSuccess, onError });
        };

    return {
        key,
        refresh,
        list,
        options,
        create: mutation('CREATE', api.create, '新增成功', ({ values }) => values),
        update: mutation('UPDATE', api.update, '更新成功', ({ values }) => values),
        remove: mutation('REMOVE', api.remove, '刪除成功', ({ ids }) => ids)
    };
};
