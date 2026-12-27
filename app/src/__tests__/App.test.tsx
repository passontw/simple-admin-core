import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react-native';

import { App } from '../App';

// App.tsx 僅 import 'react-native-reanimated' 做初始化副作用，
// 測試環境沒有原生 worklets runtime，故以空模組取代。
jest.mock('react-native-reanimated', () => ({}));

// jest-expo 的 transformIgnorePatterns 預設不轉譯 react-redux 的 ESM 輸出，
// 這裡只需要 Provider 把 children 原樣渲染出來即可。
jest.mock('react-redux', () => ({
  Provider: ({ children }: { children: ReactNode }) => children,
}));

jest.mock('../navigation', () => {
  const { Text } = require('react-native');
  return {
    Navigation: () => <Text>mock-navigation</Text>,
  };
});

jest.mock('../navigation/store/configureStore', () => {
  const { combineReducers, legacy_createStore } = require('redux');
  const reducer = combineReducers({
    auth: (state = { isAuth: false, user: {}, message: '' }) => state,
    fetching: (state = { pendingActionTypes: [] }) => state,
  });
  const store = legacy_createStore(reducer);

  return {
    store,
    persistor: {
      subscribe: () => () => {},
      getState: () => ({ bootstrapped: true }),
      persist: () => {},
      purge: async () => {},
      flush: async () => {},
      pause: () => {},
    },
  };
});

describe('App', () => {
  it('可以正常渲染不噴錯', () => {
    render(<App />);

    expect(screen.getByText('mock-navigation')).toBeTruthy();
  });
});
