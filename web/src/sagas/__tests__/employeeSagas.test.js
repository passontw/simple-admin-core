import types from 'constants/actionTypes';
import { testSaga } from 'redux-saga-test-plan';
import { listEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployees } from 'apis/employee';
import { employeeListAction } from 'actions/employeeActions';
import {
  employeeListSaga,
  employeeDetailSaga,
  employeeSaveSaga,
  employeeDeleteSaga,
} from '../employeeSagas';

const query = { page: 1, pageSize: 10 };

describe('employeeListSaga', () => {
  it('should put EMPLOYEE_LIST_SUCCESS with the list data when api succeeds', () => {
    const data = { total: 1, data: [{ id: 'uuid-1', username: 'admin' }] };

    testSaga(employeeListSaga, { payload: query })
      .next()
      .call(listEmployees, query)
      .next(data)
      .put({ type: types.EMPLOYEE_LIST_SUCCESS, payload: data })
      .next()
      .isDone();
  });

  it('should put EMPLOYEE_LIST_ERROR with mapped message when api returns 403', () => {
    testSaga(employeeListSaga, { payload: query })
      .next()
      .call(listEmployees, query)
      .throw({ response: { status: 403, data: { code: 7, msg: 'forbidden' } } })
      .put({ type: types.EMPLOYEE_LIST_ERROR, payload: { message: '沒有權限執行此操作' } })
      .next()
      .isDone();
  });
});

describe('employeeDetailSaga', () => {
  it('should put EMPLOYEE_DETAIL_SUCCESS with the employee when api succeeds', () => {
    const employee = { id: 'uuid-1', username: 'admin' };

    testSaga(employeeDetailSaga, { payload: 'uuid-1' })
      .next()
      .call(getEmployee, 'uuid-1')
      .next(employee)
      .put({ type: types.EMPLOYEE_DETAIL_SUCCESS, payload: employee })
      .next()
      .isDone();
  });
});

describe('employeeSaveSaga', () => {
  it('should call createEmployee when the payload has no id', () => {
    const values = { username: 'tester', password: 'secret1' };

    testSaga(employeeSaveSaga, { payload: values })
      .next()
      .call(createEmployee, values)
      .next()
      .put({ type: types.EMPLOYEE_SAVE_SUCCESS, payload: undefined })
      .next()
      .isDone();
  });

  it('should call updateEmployee when the payload has an id', () => {
    const values = { id: 'uuid-1', nickname: 'Tester' };

    testSaga(employeeSaveSaga, { payload: values })
      .next()
      .call(updateEmployee, values)
      .next()
      .put({ type: types.EMPLOYEE_SAVE_SUCCESS, payload: undefined })
      .next()
      .isDone();
  });

  it('should put EMPLOYEE_SAVE_ERROR with the server message when api returns 409', () => {
    const values = { username: 'tester', password: 'secret1' };

    testSaga(employeeSaveSaga, { payload: values })
      .next()
      .call(createEmployee, values)
      .throw({ response: { status: 409, data: { code: 6, msg: '帳號已存在' } } })
      .put({ type: types.EMPLOYEE_SAVE_ERROR, payload: { message: '帳號已存在' } })
      .next()
      .isDone();
  });
});

describe('employeeDeleteSaga', () => {
  it('should delete then reload the list with the same query', () => {
    testSaga(employeeDeleteSaga, { payload: { ids: ['uuid-1'], query } })
      .next()
      .call(deleteEmployees, ['uuid-1'])
      .next()
      .put({ type: types.EMPLOYEE_DELETE_SUCCESS, payload: undefined })
      .next()
      .put(employeeListAction(query))
      .next()
      .isDone();
  });

  it('should put EMPLOYEE_DELETE_ERROR when api fails', () => {
    testSaga(employeeDeleteSaga, { payload: { ids: ['uuid-1'], query } })
      .next()
      .call(deleteEmployees, ['uuid-1'])
      .throw({ response: { status: 500 } })
      .put({ type: types.EMPLOYEE_DELETE_ERROR, payload: { message: '伺服器發生錯誤，請稍後再試' } })
      .next()
      .isDone();
  });
});
