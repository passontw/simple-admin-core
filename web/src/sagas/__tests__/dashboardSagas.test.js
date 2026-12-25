import { call } from 'redux-saga/effects';
import types from 'constants/actionTypes';
import { testSaga } from 'redux-saga-test-plan';
import { listEmployees } from 'apis/employee';
import { listRoles } from 'apis/role';
import { dashboardSummarySaga } from '../dashboardSagas';

const query = { page: 1, pageSize: 1 };

describe('dashboardSummarySaga', () => {
  it('should put the employee and role totals when both apis succeed', () => {
    testSaga(dashboardSummarySaga)
      .next()
      .all([call(listEmployees, query), call(listRoles, query)])
      .next([{ total: 3 }, { total: 2 }])
      .put({ type: types.DASHBOARD_SUMMARY_SUCCESS, payload: { employeeTotal: 3, roleTotal: 2 } })
      .next()
      .isDone();
  });

  it('should put DASHBOARD_SUMMARY_ERROR when an api fails', () => {
    testSaga(dashboardSummarySaga)
      .next()
      .all([call(listEmployees, query), call(listRoles, query)])
      .throw({ response: { status: 500 } })
      .put({ type: types.DASHBOARD_SUMMARY_ERROR, payload: { message: '伺服器發生錯誤，請稍後再試' } })
      .next()
      .isDone();
  });
});
