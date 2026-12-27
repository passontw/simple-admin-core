jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('redux-devtools-expo-dev-plugin', () => ({
  composeWithDevTools: (enhancer: unknown) => enhancer,
}));

import initialState from '../reducers/initialState';

describe('configureStore', () => {
  it('建立 store 且初始 state 符合 reducers 的預設值', () => {
    const { store } = require('../configureStore');

    const state = store.getState();

    expect(state.auth).toEqual(initialState.auth);
    expect(state.fetching).toEqual(initialState.fetching);
  });

  it('同時匯出 persistor', () => {
    const { persistor } = require('../configureStore');

    expect(persistor).toBeDefined();
    expect(typeof persistor.purge).toBe('function');
  });

  it('dispatch SIGN_IN_SUCCESS 後 auth state 正確更新', () => {
    const { store } = require('../configureStore');
    const user = { id: 1, username: 'u', nickname: 'n' };

    store.dispatch({ type: 'SIGN_IN_SUCCESS', payload: { user } });

    expect(store.getState().auth).toEqual({ ...initialState.auth, user, isAuth: true });
  });
});
