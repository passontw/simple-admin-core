import { useEffect, useMemo, useState } from 'react';
import { AppBar, Box, Typography, useMediaQuery } from '@mui/material';
import { ThemeProvider, useTheme } from '@mui/material/styles';

import Header from './Header';
import Sidebar, { HEADER_HEIGHT } from './Sidebar';
import FunctionSearch from './FunctionSearch';
import PreferencesDrawer from './PreferencesDrawer';
import LockScreen from './LockScreen';
import Logo from './Logo';
import { createAppTheme } from '../themes';

const flatten = (items) => items.flatMap((item) => item.children ?? [item]);

/** 讓子樹固定使用深色主題 */
const DarkScope = ({ enabled, preferences, children }) => {
    const outer = useTheme();
    const dark = useMemo(
        () => createAppTheme({ ...preferences, mode: 'dark' }),
        [preferences]
    );
    return <ThemeProvider theme={enabled ? dark : outer}>{children}</ThemeProvider>;
};

const AppLayout = ({
    navItems,
    title,
    company,
    user,
    profilePath,
    docsUrl,
    preferences,
    onPreferencesChange,
    onCopyPreferences,
    onClearCache,
    locked,
    unlockError,
    onLock,
    onUnlock,
    onLogout,
    children
}) => {
    const theme = useTheme();
    const desktop = useMediaQuery(theme.breakpoints.up('md'));
    const [mobileOpen, setMobileOpen] = useState(false);
    const [overlay, setOverlay] = useState(null);
    const sidebarOpen = desktop ? preferences.sidebarOpen : mobileOpen;

    const toggleSidebar = () => (desktop ? onPreferencesChange({ sidebarOpen: !preferences.sidebarOpen }) : setMobileOpen(!mobileOpen));
    const closeOverlay = () => setOverlay(null);

    useEffect(() => {
        const openSearch = (event) => {
            if (locked || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
            event.preventDefault();
            setOverlay('search');
        };
        window.addEventListener('keydown', openSearch);
        return () => window.removeEventListener('keydown', openSearch);
    }, [locked]);

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.paper' }}>
            <DarkScope enabled={preferences.darkHeader} preferences={preferences}>
                <AppBar
                    enableColorOnDark
                    position="fixed"
                    elevation={0}
                    color="inherit"
                    sx={{ bgcolor: 'background.paper', color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider' }}
                >
                    <Header
                        brand={<Logo />}
                        breadcrumb={title}
                        company={company}
                        user={user}
                        profilePath={profilePath}
                        docsUrl={docsUrl}
                        isDark={theme.palette.mode === 'dark'}
                        language={preferences.language}
                        onToggleSidebar={toggleSidebar}
                        onSearch={() => setOverlay('search')}
                        onPreferences={() => setOverlay('preferences')}
                        onToggleTheme={() => onPreferencesChange({ mode: theme.palette.mode === 'dark' ? 'light' : 'dark' })}
                        onLanguage={(language) => onPreferencesChange({ language })}
                        onLock={onLock}
                        onLogout={onLogout}
                    />
                </AppBar>
            </DarkScope>

            <DarkScope enabled={preferences.darkSidebar} preferences={preferences}>
                <Sidebar items={navItems} brand={<Logo />} permanent={desktop} open={sidebarOpen} onClose={toggleSidebar} />
            </DarkScope>

            <Box
                component="main"
                sx={{
                    ...theme.typography.mainContent,
                    width: 'auto',
                    minWidth: 0,
                    marginTop: `${HEADER_HEIGHT}px`,
                    marginRight: 0,
                    minHeight: `calc(100vh - ${HEADER_HEIGHT}px)`,
                    borderRadius: 0,
                    padding: { xs: '12px', sm: '20px' }
                }}
            >
                <Typography variant="h2" component="h1" sx={{ mb: 2 }}>
                    {title}
                </Typography>
                {children}
            </Box>

            {overlay === 'search' && <FunctionSearch items={flatten(navItems)} onClose={closeOverlay} />}
            {overlay === 'preferences' && (
                <PreferencesDrawer
                    preferences={preferences}
                    onChange={onPreferencesChange}
                    onCopy={onCopyPreferences}
                    onClearCache={onClearCache}
                    onClose={closeOverlay}
                />
            )}
            {locked && <LockScreen error={unlockError} onUnlock={onUnlock} onLogout={onLogout} />}
        </Box>
    );
};

export default AppLayout;
