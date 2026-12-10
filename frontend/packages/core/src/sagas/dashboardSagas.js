import { call } from 'redux-saga/effects';

import { dashboardApi } from '../apis/dashboard';
import { requestSaga } from './requestSaga';

export function* getDashboardSaga() {
    yield* requestSaga('DASHBOARD_GET', call(dashboardApi.get));
}
