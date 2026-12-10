import { useMemo } from 'react';
import { Provider, useSelector } from 'react-redux';
import { CssBaseline, useMediaQuery } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { AppContext } from '@sa/core';
import { createAppTheme, NotifyProvider } from '@sa/ui';

const Themed = ({ children }) => {
    const preferences = useSelector((state) => state.preferences);
    const systemDark = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
    const mode = preferences.mode === 'system' ? (systemDark ? 'dark' : 'light') : preferences.mode;
    const theme = useMemo(
        () => createAppTheme({ ...preferences, mode }),
        [preferences, mode]
    );

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <NotifyProvider>{children}</NotifyProvider>
        </ThemeProvider>
    );
};

/** context 由 createAppContext 建立 */
const AppRoot = ({ context, children }) => (
    <AppContext.Provider value={context}>
        <Provider store={context.store}>
            <Themed>{children}</Themed>
        </Provider>
    </AppContext.Provider>
);

export default AppRoot;
