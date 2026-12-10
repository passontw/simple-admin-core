import { call } from 'redux-saga/effects';

import { userApi } from '../apis/user';
import { createCrudSagas } from './createCrudSagas';
import { requestSaga } from './requestSaga';

export const userSagas = createCrudSagas('user', userApi);

export function* forceLogoutSaga({ payload: { id, ...callbacks } }) {
    yield* requestSaga('USER_FORCE_LOGOUT', call(userApi.forceLogout, id), { message: '已強制登出', after: userSagas.refresh, ...callbacks });
}
