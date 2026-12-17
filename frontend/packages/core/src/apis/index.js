import { setGetToken } from './http';
import { createRealApi } from './createRealApi';
import { createMockApi } from '../mock/createMockApi';

let server;

export const setupApis = (scope, { getToken = () => null } = {}) => {
    setGetToken(getToken);
    server = import.meta.env.MODE === 'test'
        ? createMockApi(scope, { getToken })
        : createRealApi(scope);
};

export const getServer = () => server;
