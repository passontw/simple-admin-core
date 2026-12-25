import server, { unwrap } from './index';

export const loginResult = ({ username, password }) =>
  server.post('/user/login', { username, password }).then(unwrap);

export const logoutRequest = () => server.get('/user/logout');
