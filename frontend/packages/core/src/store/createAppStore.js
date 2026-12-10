import { applyMiddleware, combineReducers, legacy_createStore as createStore } from 'redux';
import createSagaMiddleware from 'redux-saga';

import { authReducer, authSaga, initialAuth } from './auth';
import { initialPreferences, preferencesReducer } from './preferences';

export const storageKeys = (scope) => ({ auth: `sa.${scope}.auth`, preferences: `sa.${scope}.preferences` });

const read = (storage, key) => {
    try {
        return JSON.parse(storage.getItem(key)) ?? {};
    } catch {
        return {};
    }
};

/** 登入狀態存 sessionStorage（重新整理保留、關閉分頁即清除），偏好設定存 localStorage */
export const createAppStore = ({ api, scope }) => {
    const keys = storageKeys(scope);
    const sagaMiddleware = createSagaMiddleware();
    const store = createStore(
        combineReducers({ auth: authReducer, preferences: preferencesReducer }),
        {
            auth: { ...initialAuth, ...read(sessionStorage, keys.auth) },
            preferences: { ...initialPreferences, ...read(localStorage, keys.preferences) }
        },
        applyMiddleware(sagaMiddleware)
    );

    let previous = store.getState();
    store.subscribe(() => {
        const { auth, preferences } = store.getState();
        if (auth !== previous.auth) {
            sessionStorage.setItem(keys.auth, JSON.stringify({ session: auth.session, locked: auth.locked }));
        }
        if (preferences !== previous.preferences) {
            localStorage.setItem(keys.preferences, JSON.stringify(preferences));
        }
        previous = store.getState();
    });

    sagaMiddleware.run(authSaga, api, scope);
    return store;
};
