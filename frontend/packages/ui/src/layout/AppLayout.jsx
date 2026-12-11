import { useEffect, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { ThemeProvider, useTheme } from '@mui/material/styles';

import Header from './Header';
import Sidebar from './Sidebar';
import FunctionSearch from './FunctionSearch';
import PreferencesDrawer from './PreferencesDrawer';
import LanguageMenu from './LanguageMenu';
import AccountMenu from './AccountMenu';
import LockScreen from './LockScreen';
import LayoutRootContext from './LayoutRootContext';
import { designSx, designVarsSx } from './designSx';
import { createAppTheme } from '../themes';

/** 功能搜尋只列出群組內的功能，不含控制台 */
const groupedItems = (items) => items.flatMap((item) => item.children ?? []);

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
    const [overlay, setOverlay] = useState(null);
    // 面板掛在版面根節點內
    const [root, setRoot] = useState(null);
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

    const lockScreen = () => {
        closeOverlay();
        onLock();
    };

    return (
        <Box
            ref={setRoot}
            sx={[designVarsSx, { position: 'relative', display: 'flex', flexWrap: 'wrap', minHeight: 'max(100vh, 900px)', bgcolor: 'var(--ui-bg)' }]}
        >
            <DarkScope enabled={preferences.darkSidebar} preferences={preferences}>
                <Sidebar items={navItems} />
            </DarkScope>

            <Box sx={{ flex: '999 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <DarkScope enabled={preferences.darkHeader} preferences={preferences}>
                    <Header
                        company={company}
                        title={title}
                        onOpen={setOverlay}
                        onToggleTheme={() => onPreferencesChange({ mode: theme.palette.mode === 'dark' ? 'light' : 'dark' })}
                    />
                </DarkScope>
                <Box component="main" sx={{ p: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <Box component="h1" sx={[designSx, { m: 0, fontSize: 22, fontWeight: 700 }]}>
                        {title}
                    </Box>
                    <Box>
                        <LayoutRootContext.Provider value={root}>{children}</LayoutRootContext.Provider>
                    </Box>
                </Box>
            </Box>

            {root && (
                <>
                    {overlay === 'search' && <FunctionSearch container={root} items={groupedItems(navItems)} onClose={closeOverlay} />}
                    {overlay === 'preferences' && (
                        <PreferencesDrawer
                            container={root}
                            preferences={preferences}
                            onChange={onPreferencesChange}
                            onCopy={onCopyPreferences}
                            onClearCache={onClearCache}
                            onClose={closeOverlay}
                        />
                    )}
                    {overlay === 'language' && (
                        <LanguageMenu
                            container={root}
                            language={preferences.language}
                            onChange={(language) => onPreferencesChange({ language })}
                            onClose={closeOverlay}
                        />
                    )}
                    {overlay === 'account' && (
                        <AccountMenu
                            container={root}
                            user={user}
                            company={company}
                            profilePath={profilePath}
                            docsUrl={docsUrl}
                            onLock={lockScreen}
                            onLogout={onLogout}
                            onClose={closeOverlay}
                        />
                    )}
                    {locked && <LockScreen container={root} error={unlockError} onUnlock={onUnlock} onLogout={onLogout} />}
                </>
            )}
        </Box>
    );
};

export default AppLayout;
