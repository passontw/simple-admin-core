import server, { unwrap } from './index';

export const listRoles = ({ page, pageSize }) =>
  server.post('/role/list', { page, pageSize }).then(unwrap);

export const getRole = (id) => server.post('/role', { id }).then(unwrap);

export const createRole = (values) => server.post('/role/create', values);

export const updateRole = (values) => server.post('/role/update', values);

export const deleteRoles = (ids) => server.post('/role/delete', { ids });
