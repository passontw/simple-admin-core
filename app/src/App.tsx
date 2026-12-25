import 'react-native-reanimated';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { PersistGate } from 'redux-persist/integration/react';

import { navigationThemes, paperThemes } from './constants/theme';
import { Navigation } from './navigation';
import { Provider } from 'react-redux';
import { store, persistor } from './navigation/store/configureStore';

SplashScreen.preventAutoHideAsync();

export function App() {
  const colorMode = useColorScheme() === 'dark' ? 'dark' : 'light';

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <PaperProvider theme={paperThemes[colorMode]}>
          <Navigation
            theme={navigationThemes[colorMode]}
            linking={{
              enabled: 'auto',
              prefixes: [
                'simpleadmin://',
              ],
            }}
            onReady={() => {
              SplashScreen.hideAsync();
            }}
          />
        </PaperProvider>
      </PersistGate>
    </Provider>
  );
}
