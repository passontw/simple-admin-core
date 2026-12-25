import types from 'constants/actionTypes';
import { getServer } from './index';

export const setupInterceptors = ({ dispatch, getState }) => {
  const server = getServer();

  server.interceptors.request.use((config) => {
    const { token } = getState().auth;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  server.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        dispatch({ type: types.SIGN_OUT });
      }
      return Promise.reject(error);
    },
  );
};
