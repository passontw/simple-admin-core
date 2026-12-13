import { setGetToken } from './http';
import { createRealApi } from './createRealApi';

let server;

export const setupApis = (scope, { getToken = () => null } = {}) => {
    setGetToken(getToken);
    server = createRealApi(scope);
};

export const getServer = () => server;
