import { call, put } from 'redux-saga/effects';
import { listEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployees } from 'apis/employee';
import { employeeListAction } from 'actions/employeeActions';
import { createRequestSaga, errorAction, successAction } from './requestSaga';

export const employeeListSaga = createRequestSaga('EMPLOYEE_LIST', listEmployees);

export const employeeDetailSaga = createRequestSaga('EMPLOYEE_DETAIL', getEmployee);

export function* employeeSaveSaga({ payload }) {
  try {
    yield call(payload.id ? updateEmployee : createEmployee, payload);
    yield put(successAction('EMPLOYEE_SAVE'));
  } catch (error) {
    yield put(errorAction('EMPLOYEE_SAVE', error));
  }
}

/** 刪除後以原查詢條件重新載入列表 */
export function* employeeDeleteSaga({ payload: { ids, query } }) {
  try {
    yield call(deleteEmployees, ids);
    yield put(successAction('EMPLOYEE_DELETE'));
    yield put(employeeListAction(query));
  } catch (error) {
    yield put(errorAction('EMPLOYEE_DELETE', error));
  }
}
