import { applyMiddleware, compose, legacy_createStore as createStore } from 'redux';
import createSagaMiddleware from 'redux-saga';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/es/storage';
import createWebStorage from 'redux-persist/es/storage/createWebStorage';

import { createRootReducer } from '../reducers';
import authReducer from '../reducers/authReducer';
import rootSaga from '../sagas';
import { startFetchingMiddleware, stopFetchingMiddleware } from '../middlewares/fetchingMiddleware';

/** scope: 'platform' | 'tenant' */
export const configureStore = (scope) => {
    const sagaMiddleware = createSagaMiddleware();
    const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;
    // auth 含 token，存 sessionStorage（重新整理保留、關閉分頁即清除）；偏好設定與記住的帳號存 localStorage
    const authPersistConfig = { storage: createWebStorage('session'), key: `sa.${scope}.auth`, whitelist: ['session', 'locked'] };
    const persistConfig = { storage, key: `sa.${scope}`, whitelist: ['customization', 'rememberedAccount'] };

    const store = createStore(
        persistReducer(persistConfig, createRootReducer(persistReducer(authPersistConfig, authReducer))),
        { app: { scope } },
        composeEnhancers(applyMiddleware(startFetchingMiddleware, sagaMiddleware, stopFetchingMiddleware))
    );
    sagaMiddleware.run(rootSaga, { scope, getToken: () => store.getState().auth.session?.token });

    return { store, persistor: persistStore(store) };
};
