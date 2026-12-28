import types from 'constants/actionTypes';
import employeeReducer from '../employeeReducer';
import roleReducer from '../roleReducer';
import dashboardReducer from '../dashboardReducer';
import initialState from '../initialState';

describe('employeeReducer', () => {
  it('should return the initial employee state', () => {
    expect(employeeReducer(undefined, { type: '@@INIT' })).toEqual(initialState.employee);
  });

  it('should store list and total on EMPLOYEE_LIST_SUCCESS', () => {
    const payload = { total: 1, data: [{ id: 'uuid-1' }] };

    expect(employeeReducer(initialState.employee, { type: types.EMPLOYEE_LIST_SUCCESS, payload })).toMatchObject({
      list: [{ id: 'uuid-1' }],
      total: 1,
    });
  });

  it('should default list and total when EMPLOYEE_LIST_SUCCESS payload omits them', () => {
    expect(employeeReducer(initialState.employee, { type: types.EMPLOYEE_LIST_SUCCESS, payload: {} })).toMatchObject(
      { list: [], total: 0 },
    );
  });

  it('should clear the error message when fetching the list', () => {
    const failed = { ...initialState.employee, errorMessage: '載入失敗' };

    expect(employeeReducer(failed, { type: types.EMPLOYEE_LIST }).errorMessage).toBe('');
  });

  it('should clear current and saved when the detail is requested', () => {
    const state = { ...initialState.employee, current: { id: 'uuid-1' }, saved: true };

    expect(employeeReducer(state, { type: types.EMPLOYEE_DETAIL })).toMatchObject({ current: null, saved: false });
  });

  it('should store current on EMPLOYEE_DETAIL_SUCCESS', () => {
    const payload = { id: 'uuid-1', username: 'admin' };

    expect(employeeReducer(initialState.employee, { type: types.EMPLOYEE_DETAIL_SUCCESS, payload }).current).toEqual(
      payload,
    );
  });

  it('should mark saved on EMPLOYEE_SAVE_SUCCESS and clear it on form reset', () => {
    const saved = employeeReducer(initialState.employee, { type: types.EMPLOYEE_SAVE_SUCCESS });

    expect(saved.saved).toBe(true);
    expect(employeeReducer(saved, { type: types.EMPLOYEE_FORM_RESET }).saved).toBe(false);
  });

  it('should store the error message on errors and clear it when saving again', () => {
    const failed = employeeReducer(initialState.employee, {
      type: types.EMPLOYEE_SAVE_ERROR,
      payload: { message: '帳號已存在' },
    });

    expect(failed.errorMessage).toBe('帳號已存在');
    expect(employeeReducer(failed, { type: types.EMPLOYEE_SAVE }).errorMessage).toBe('');
  });
});

describe('roleReducer', () => {
  it('should return the initial role state', () => {
    expect(roleReducer(undefined, { type: '@@INIT' })).toEqual(initialState.role);
  });

  it('should store options on ROLE_OPTIONS_SUCCESS without touching the paged list', () => {
    const payload = { total: 1, data: [{ id: 1, name: 'admin' }] };

    const state = roleReducer(initialState.role, { type: types.ROLE_OPTIONS_SUCCESS, payload });

    expect(state.options).toEqual(payload.data);
    expect(state.list).toEqual([]);
  });

  it('should default options when ROLE_OPTIONS_SUCCESS payload has no data', () => {
    const state = roleReducer(initialState.role, { type: types.ROLE_OPTIONS_SUCCESS, payload: {} });

    expect(state.options).toEqual([]);
  });

  it('should store list and total on ROLE_LIST_SUCCESS', () => {
    const payload = { total: 2, data: [{ id: 1 }, { id: 2 }] };

    expect(roleReducer(initialState.role, { type: types.ROLE_LIST_SUCCESS, payload })).toMatchObject({
      list: payload.data,
      total: 2,
    });
  });
});

describe('dashboardReducer', () => {
  it('should store totals on DASHBOARD_SUMMARY_SUCCESS', () => {
    const payload = { employeeTotal: 3, roleTotal: 2 };

    expect(dashboardReducer(initialState.dashboard, { type: types.DASHBOARD_SUMMARY_SUCCESS, payload })).toEqual(payload);
  });
});
