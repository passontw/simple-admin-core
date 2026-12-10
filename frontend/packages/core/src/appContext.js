import { createContext, useContext } from 'react';

import { createMockApi } from './mock/createMockApi';
import { createAppStore } from './store/createAppStore';

/** 建立應用所需的 API 與 store。scope: 'platform' | 'tenant' */
export const createAppContext = (scope) => {
    let store;
    const api = createMockApi(scope, { getToken: () => store.getState().auth.session?.token });
    store = createAppStore({ api, scope });
    return { scope, api, store };
};

export const AppContext = createContext(null);

export const useApi = () => useContext(AppContext).api;
export const useScope = () => useContext(AppContext).scope;
