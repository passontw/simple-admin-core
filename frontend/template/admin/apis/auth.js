import server from './index';

export const loginResult = ({ username, password }) =>
  server.post('/core/public/user/login', { username, password });
