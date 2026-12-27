import types from 'constants/actionTypes';
import { testSaga } from 'redux-saga-test-plan';
import { signInSaga, logoutSaga } from '../authSagas';
import { dashboardSummarySaga } from '../dashboardSagas';
import { employeeListSaga, employeeDetailSaga, employeeSaveSaga, employeeDeleteSaga } from '../employeeSagas';
import { roleListSaga, roleOptionsSaga, roleDetailSaga, roleSaveSaga, roleDeleteSaga } from '../roleSagas';
import { watchSignInSaga, watchDashboardSaga, watchEmployeeSaga, watchRoleSaga } from '../watcher';

describe('watchSignInSaga', () => {
  it('should takeLatest SIGN_IN with signInSaga and LOGOUT with logoutSaga', () => {
    testSaga(watchSignInSaga)
      .next()
      .takeLatest(types.SIGN_IN, signInSaga)
      .next()
      .takeLatest(types.LOGOUT, logoutSaga)
      .next()
      .isDone();
  });
});

describe('watchDashboardSaga', () => {
  it('should takeLatest DASHBOARD_SUMMARY with dashboardSummarySaga', () => {
    testSaga(watchDashboardSaga)
      .next()
      .takeLatest(types.DASHBOARD_SUMMARY, dashboardSummarySaga)
      .next()
      .isDone();
  });
});

describe('watchEmployeeSaga', () => {
  it('should takeLatest each employee action type with its saga', () => {
    testSaga(watchEmployeeSaga)
      .next()
      .takeLatest(types.EMPLOYEE_LIST, employeeListSaga)
      .next()
      .takeLatest(types.EMPLOYEE_DETAIL, employeeDetailSaga)
      .next()
      .takeLatest(types.EMPLOYEE_SAVE, employeeSaveSaga)
      .next()
      .takeLatest(types.EMPLOYEE_DELETE, employeeDeleteSaga)
      .next()
      .isDone();
  });
});

describe('watchRoleSaga', () => {
  it('should takeLatest each role action type with its saga', () => {
    testSaga(watchRoleSaga)
      .next()
      .takeLatest(types.ROLE_LIST, roleListSaga)
      .next()
      .takeLatest(types.ROLE_OPTIONS, roleOptionsSaga)
      .next()
      .takeLatest(types.ROLE_DETAIL, roleDetailSaga)
      .next()
      .takeLatest(types.ROLE_SAVE, roleSaveSaga)
      .next()
      .takeLatest(types.ROLE_DELETE, roleDeleteSaga)
      .next()
      .isDone();
  });
});
