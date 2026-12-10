import { useState } from 'react';
import { Link } from 'react-router';
import { Box, Chip, Divider, IconButton, ListItemText, Menu, MenuItem, Toolbar, Tooltip, Typography } from '@mui/material';
import {
    IconLanguage,
    IconMaximize,
    IconMenu2,
    IconMoon,
    IconSearch,
    IconSettings,
    IconSun,
    IconUser
} from '@tabler/icons-react';

import { DRAWER_WIDTH, HEADER_HEIGHT } from './Sidebar';

const LANGUAGES = [
    { value: 'zh-TW', label: '繁體中文' },
    { value: 'zh-CN', label: '简体中文' },
    { value: 'en', label: 'English' }
];

const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
};

const Tool = ({ label, icon: Icon, onClick }) => (
    <Tooltip title={label}>
        <IconButton color="inherit" aria-label={label} onClick={onClick}>
            <Icon stroke={1.5} size="1.3rem" />
        </IconButton>
    </Tooltip>
);

const AccountMenu = ({ anchor, user, company, profilePath, docsUrl, onLock, onLogout, onClose }) => (
    <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={onClose} slotProps={{ paper: { sx: { width: 260 } } }}>
        <Box sx={{ px: 2, py: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="h4">{user.name}</Typography>
                {user.roles.map((role) => (
                    <Chip key={role} size="small" color="primary" variant="outlined" label={role} />
                ))}
            </Box>
            <Typography variant="caption">
                {[user.department, company].filter(Boolean).join(' · ')}
            </Typography>
        </Box>
        <Divider />
        <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="body2">{company}</Typography>
        </Box>
        <MenuItem component={Link} to={profilePath} onClick={onClose}>
            個人資訊設定
        </MenuItem>
        <MenuItem component="a" href={docsUrl} target="_blank" rel="noreferrer" onClick={onClose}>
            文件
        </MenuItem>
        <MenuItem
            onClick={() => {
                onClose();
                onLock();
            }}
        >
            鎖定畫面
        </MenuItem>
        <MenuItem onClick={onLogout} sx={{ color: 'error.main' }}>
            登出
        </MenuItem>
    </Menu>
);

const Header = ({
    brand,
    breadcrumb,
    company,
    user,
    profilePath,
    docsUrl,
    isDark,
    language,
    onToggleSidebar,
    onSearch,
    onPreferences,
    onToggleTheme,
    onLanguage,
    onLock,
    onLogout
}) => {
    const [languageAnchor, setLanguageAnchor] = useState(null);
    const [accountAnchor, setAccountAnchor] = useState(null);

    return (
        <Toolbar disableGutters sx={{ height: HEADER_HEIGHT, px: 2, gap: 1 }}>
            <Box sx={{ display: { xs: 'none', md: 'block' }, width: DRAWER_WIDTH - 64 }}>{brand}</Box>
            <Tool label="切換側邊欄" icon={IconMenu2} onClick={onToggleSidebar} />
            <Typography variant="body1" color="inherit" noWrap sx={{ flexGrow: 1, minWidth: 0 }}>
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                    {company} /{' '}
                </Box>
                <strong>{breadcrumb}</strong>
            </Typography>
            <Tool label="搜尋 (Cmd/Ctrl+K)" icon={IconSearch} onClick={onSearch} />
            <Tool label="偏好設定" icon={IconSettings} onClick={onPreferences} />
            <Tool label="切換主題" icon={isDark ? IconSun : IconMoon} onClick={onToggleTheme} />
            <Tool label="語言" icon={IconLanguage} onClick={(event) => setLanguageAnchor(event.currentTarget)} />
            <Tool label="全螢幕" icon={IconMaximize} onClick={toggleFullscreen} />
            <Tool label="帳號選單" icon={IconUser} onClick={(event) => setAccountAnchor(event.currentTarget)} />

            <Menu anchorEl={languageAnchor} open={Boolean(languageAnchor)} onClose={() => setLanguageAnchor(null)}>
                {LANGUAGES.map((option) => (
                    <MenuItem
                        key={option.value}
                        selected={language === option.value}
                        onClick={() => {
                            setLanguageAnchor(null);
                            onLanguage(option.value);
                        }}
                    >
                        <ListItemText primary={option.label} />
                    </MenuItem>
                ))}
            </Menu>
            <AccountMenu
                anchor={accountAnchor}
                user={user}
                company={company}
                profilePath={profilePath}
                docsUrl={docsUrl}
                onLock={onLock}
                onLogout={onLogout}
                onClose={() => setAccountAnchor(null)}
            />
        </Toolbar>
    );
};

export default Header;
