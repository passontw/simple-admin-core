import { call } from 'redux-saga/effects';

import { tenantApi } from '../apis/tenant';
import { createCrudSagas } from './createCrudSagas';
import { requestSaga } from './requestSaga';

export const tenantSagas = createCrudSagas('tenant', tenantApi);

export function* reauthorizeAdminSaga({ payload: { id, ...callbacks } }) {
    yield* requestSaga('TENANT_REAUTHORIZE', call(tenantApi.reauthorizeAdmin, id), {
        message: '已重置租戶管理員權限',
        after: tenantSagas.refresh,
        ...callbacks
    });
}
