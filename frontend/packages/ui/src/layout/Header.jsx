import { Box } from '@mui/material';

import { designSx, iconButtonSx } from './designSx';

// 圖示路徑取自設計稿
const ICONS = {
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4 4',
    preferences: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
    theme: 'M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z',
    language: 'M4 6h10M9 4v2M6 6c1 4 4 7 7 8M12 6c-1 4-4 7-8 8M13 20l4-9 4 9M14.5 17h5',
    fullscreen: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
    account: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM5 20c1-4 4-5 7-5s6 1 7 5'
};

const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
};

const Tool = ({ label, icon, onClick }) => (
    <Box component="button" type="button" aria-label={label} title={label} onClick={onClick} sx={iconButtonSx}>
        <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d={ICONS[icon]} />
        </svg>
    </Box>
);

/** onOpen 以名稱開啟面板：search、preferences、language、account */
const Header = ({ company, title, onOpen, onToggleTheme }) => (
    <Box
        component="header"
        sx={[
            designSx,
            {
                minHeight: 64,
                bgcolor: 'var(--ui-card)',
                borderBottom: '1px solid var(--ui-line)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                p: '0 16px',
                gap: '8px'
            }
        ]}
    >
        <Box sx={{ fontSize: 14, color: 'var(--ui-sub)' }}>
            {company} / <Box component="strong" sx={{ color: 'var(--ui-text)' }}>{title}</Box>
        </Box>
        <Box sx={{ display: 'flex', gap: '4px' }}>
            <Tool label="搜尋 (⌘K)" icon="search" onClick={() => onOpen('search')} />
            <Tool label="偏好設定" icon="preferences" onClick={() => onOpen('preferences')} />
            <Tool label="切換主題" icon="theme" onClick={onToggleTheme} />
            <Tool label="語言" icon="language" onClick={() => onOpen('language')} />
            <Tool label="全螢幕" icon="fullscreen" onClick={toggleFullscreen} />
            <Tool label="帳號選單" icon="account" onClick={() => onOpen('account')} />
        </Box>
    </Box>
);

export default Header;
