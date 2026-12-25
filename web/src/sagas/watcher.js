import types from "constants/actionTypes";
import { takeLatest } from 'redux-saga/effects';
import { signInSaga, logoutSaga } from "./authSagas";
import { dashboardSummarySaga } from "./dashboardSagas";
import {
  employeeListSaga,
  employeeDetailSaga,
  employeeSaveSaga,
  employeeDeleteSaga,
} from "./employeeSagas";
import {
  roleListSaga,
  roleOptionsSaga,
  roleDetailSaga,
  roleSaveSaga,
  roleDeleteSaga,
} from "./roleSagas";

export function* watchSignInSaga() {
  yield takeLatest(types.SIGN_IN, signInSaga);
  yield takeLatest(types.LOGOUT, logoutSaga);
}

export function* watchDashboardSaga() {
  yield takeLatest(types.DASHBOARD_SUMMARY, dashboardSummarySaga);
}

export function* watchEmployeeSaga() {
  yield takeLatest(types.EMPLOYEE_LIST, employeeListSaga);
  yield takeLatest(types.EMPLOYEE_DETAIL, employeeDetailSaga);
  yield takeLatest(types.EMPLOYEE_SAVE, employeeSaveSaga);
  yield takeLatest(types.EMPLOYEE_DELETE, employeeDeleteSaga);
}

export function* watchRoleSaga() {
  yield takeLatest(types.ROLE_LIST, roleListSaga);
  yield takeLatest(types.ROLE_OPTIONS, roleOptionsSaga);
  yield takeLatest(types.ROLE_DETAIL, roleDetailSaga);
  yield takeLatest(types.ROLE_SAVE, roleSaveSaga);
  yield takeLatest(types.ROLE_DELETE, roleDeleteSaga);
}
