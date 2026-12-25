import server, { unwrap } from './index';

export const listEmployees = ({ page, pageSize }) =>
  server.post('/user/list', { page, pageSize }).then(unwrap);

export const getEmployee = (id) => server.post('/user', { id }).then(unwrap);

export const createEmployee = (values) => server.post('/user/create', values);

export const updateEmployee = (values) => server.post('/user/update', values);

export const deleteEmployees = (ids) => server.post('/user/delete', { ids });
