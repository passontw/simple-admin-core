import {applyMiddleware, compose, legacy_createStore as createStore} from 'redux';
import createSagaMiddleware from 'redux-saga';
import {persistStore, persistReducer} from 'redux-persist';
import storage from 'redux-persist/es/storage';
import rootReducer from '../reducers';
import rootSaga from '../sagas/index';
import { startFetchingMiddleware, stopFetchingMiddleware } from '../middlewares/fetchingMiddleware';

const persistConfig = {
  storage,
  key: 'simple-admin',
  whitelist: ['customization'],
};

const configureStore = () => {
  const sagaMiddleware = createSagaMiddleware({});
  const composeEnhancers =
    window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;

  const persistedReducer = persistReducer(persistConfig, rootReducer);
  const store = createStore(
    persistedReducer,
    composeEnhancers(applyMiddleware(startFetchingMiddleware, sagaMiddleware, stopFetchingMiddleware)),
  );

  const persistor = persistStore(store);
  if (import.meta.hot) {
    import.meta.hot.accept('../reducers/index', (nextModule) => {
      store.replaceReducer(
        persistReducer(persistConfig, nextModule.default),
      );
    });
  }
  return {
    persistor,
    store: {
      ...store,
      runSaga: sagaMiddleware.run(rootSaga),
    },
  };
};

const {store, persistor} = configureStore();

export {persistor};
export default store;
