import { all, call, put } from 'redux-saga/effects';
import { listEmployees } from 'apis/employee';
import { listRoles } from 'apis/role';
import { errorAction, successAction } from './requestSaga';

const TOTAL_ONLY_QUERY = { page: 1, pageSize: 1 };

export function* dashboardSummarySaga() {
  try {
    const [employees, roles] = yield all([
      call(listEmployees, TOTAL_ONLY_QUERY),
      call(listRoles, TOTAL_ONLY_QUERY),
    ]);
    yield put(successAction('DASHBOARD_SUMMARY', { employeeTotal: employees.total, roleTotal: roles.total }));
  } catch (error) {
    yield put(errorAction('DASHBOARD_SUMMARY', error));
  }
}
