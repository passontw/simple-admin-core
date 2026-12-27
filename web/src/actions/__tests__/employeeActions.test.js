import types from 'constants/actionTypes';
import {
  employeeListAction,
  employeeDetailAction,
  employeeSaveAction,
  employeeDeleteAction,
  employeeFormResetAction,
} from '../employeeActions';

describe('employeeActions', () => {
  it('should create an EMPLOYEE_LIST action with the query as payload', () => {
    const query = { page: 1, pageSize: 10 };

    expect(employeeListAction(query)).toEqual({ type: types.EMPLOYEE_LIST, payload: query });
  });

  it('should create an EMPLOYEE_DETAIL action with the id as payload', () => {
    expect(employeeDetailAction('uuid-1')).toEqual({ type: types.EMPLOYEE_DETAIL, payload: 'uuid-1' });
  });

  it('should create an EMPLOYEE_SAVE action with the values as payload', () => {
    const values = { username: 'admin' };

    expect(employeeSaveAction(values)).toEqual({ type: types.EMPLOYEE_SAVE, payload: values });
  });

  it('should create an EMPLOYEE_DELETE action with ids and query as payload', () => {
    const ids = ['uuid-1'];
    const query = { page: 1, pageSize: 10 };

    expect(employeeDeleteAction({ ids, query })).toEqual({ type: types.EMPLOYEE_DELETE, payload: { ids, query } });
  });

  it('should create an EMPLOYEE_FORM_RESET action', () => {
    expect(employeeFormResetAction()).toEqual({ type: types.EMPLOYEE_FORM_RESET });
  });
});
