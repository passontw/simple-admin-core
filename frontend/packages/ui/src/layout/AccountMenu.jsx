import { Fragment } from 'react';
import { Link, useLocation } from 'react-router';
import { Box } from '@mui/material';

import Overlay from './Overlay';
import { accentLinkSx, buttonSx, currentRowSx, designSx, panelShadow, panelSx, rowSx } from './designSx';

const badgeSx = { p: '3px 10px', borderRadius: '6px', fontSize: 12, color: '#1b5e20', bgcolor: '#e8f5e9' };

const AccountMenu = ({ container, user, company, profilePath, docsUrl, onLock, onLogout, onClose }) => {
    const onProfile = useLocation().pathname === profilePath;

    return (
        <Overlay
            container={container}
            onClose={onClose}
            role="group"
            aria-label="帳號選單"
            sx={[designSx, panelSx, { position: 'absolute', top: 60, right: 16, width: 260, p: '12px', gap: '4px', boxShadow: panelShadow }]}
        >
            <Box sx={{ p: '8px 12px' }}>
                <strong>{user.name}</strong>{' '}
                {user.roles.map((role) => (
                    <Fragment key={role}>
                        <Box component="span" sx={badgeSx}>
                            {role}
                        </Box>{' '}
                    </Fragment>
                ))}
                <Box sx={{ fontSize: 12, color: 'var(--ui-sub)' }}>{[user.department, company].filter(Boolean).join(' · ')}</Box>
            </Box>
            <Box sx={[rowSx, { borderRadius: 0 }]}>{company}</Box>
            <Box
                component={Link}
                to={profilePath}
                onClick={onClose}
                aria-current={onProfile ? 'page' : undefined}
                sx={[rowSx, onProfile && currentRowSx]}
            >
                個人資訊設定
            </Box>
            <Box
                component="a"
                href={docsUrl}
                target="_blank"
                rel="noreferrer"
                onClick={onClose}
                sx={[rowSx, accentLinkSx, { borderRadius: 0 }]}
            >
                文件
            </Box>
            <Box component="button" type="button" onClick={onLock} sx={buttonSx}>
                鎖定畫面
            </Box>
            <Box
                component="a"
                href="/login"
                onClick={(event) => {
                    event.preventDefault();
                    onLogout();
                }}
                // 連結預設為 content-box；需高於 designSx 的 revert，含邊框才是 40px
                sx={[buttonSx, { color: '#c62828', '&&': { boxSizing: 'border-box' } }]}
            >
                登出
            </Box>
        </Overlay>
    );
};

export default AccountMenu;
