import { useMemo } from 'react';
import { Provider, useSelector } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { CssBaseline, useMediaQuery } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { createAppTheme } from '@sa/ui';

import NotificationContainer from '../components/NotificationContainer';

const Themed = ({ children }) => {
    const customization = useSelector((state) => state.customization);
    const systemDark = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
    const mode = customization.mode === 'system' ? (systemDark ? 'dark' : 'light') : customization.mode;
    const theme = useMemo(() => createAppTheme({ ...customization, mode }), [customization, mode]);

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            {children}
            <NotificationContainer />
        </ThemeProvider>
    );
};

/** store 與 persistor 由 configureStore 建立 */
const AppRoot = ({ store, persistor, children }) => (
    <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
            <Themed>{children}</Themed>
        </PersistGate>
    </Provider>
);

export default AppRoot;
