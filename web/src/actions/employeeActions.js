import types from 'constants/actionTypes';

export const employeeListAction = (query) => ({ type: types.EMPLOYEE_LIST, payload: query });

export const employeeDetailAction = (id) => ({ type: types.EMPLOYEE_DETAIL, payload: id });

export const employeeSaveAction = (values) => ({ type: types.EMPLOYEE_SAVE, payload: values });

export const employeeDeleteAction = ({ ids, query }) => ({ type: types.EMPLOYEE_DELETE, payload: { ids, query } });

export const employeeFormResetAction = () => ({ type: types.EMPLOYEE_FORM_RESET });
