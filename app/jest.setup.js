// jest-expo preset 沒有內建 react-native-safe-area-context 的 mock，
// react-native-paper 的 Appbar 等元件會呼叫 useSafeAreaInsets，
// 測試渲染時需要 SafeAreaProvider context，故在全域套用官方提供的 jest mock。
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);
