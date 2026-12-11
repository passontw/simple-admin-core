import { useEffect } from 'react';
import { Box } from '@mui/material';

import { browserDefaultsSx } from './designSx';

const Brand = () => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: 22, fontWeight: 700 }}>
        <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
            <rect width="36" height="36" rx="10" fill="#673ab7" />
            <path d="M10 27 18 9l8 18M13.5 20h9" fill="none" stroke="#ffffff" strokeWidth="3" />
        </svg>
        Simple Admin
    </Box>
);

const Illustration = () => (
    <svg width="320" height="200" viewBox="0 0 320 200" aria-hidden="true">
        <path d="M160 100 300 140 160 190 20 140Z" fill="#29314f" />
        <path d="M160 62 300 102 160 152 20 102Z" fill="#1565c0" />
        <path d="M160 18 300 60 160 110 20 60Z" fill="#2196f3" />
        <circle cx="110" cy="58" r="12" fill="#ffffff" />
        <circle cx="160" cy="46" r="12" fill="#b39ddb" />
        <circle cx="210" cy="62" r="12" fill="#90caf9" />
    </svg>
);

/** --auth-* 供表單控制項取色，淺色模式的值即設計稿色票 */
const rootSx = (theme) => ({
    '--auth-text': theme.palette.text.dark,
    '--auth-sub': theme.palette.mode === 'dark' ? theme.palette.text.secondary : '#4b5565',
    '--auth-tab': theme.palette.text.primary,
    '--auth-paper': theme.palette.background.paper,
    '--auth-soft': theme.typography.mainContent.backgroundColor,
    '--auth-input': theme.palette.grey[50],
    '--auth-border': theme.palette.grey[500],
    '--auth-primary': theme.palette.primary.main,
    '--auth-primary-hover': theme.palette.primary.dark,
    '--auth-on-primary': theme.palette.primary.contrastText,
    ...browserDefaultsSx(theme),
    display: 'flex',
    flexWrap: 'wrap',
    minHeight: '100vh',
    bgcolor: 'var(--auth-soft)',
    color: 'var(--auth-text)'
});

/** 未登入頁面：左側品牌說明、右側表單卡片，寬度不足時上下排列。documentTitle 為瀏覽器分頁標題 */
const AuthLayout = ({ title, documentTitle = title, subtitle, children }) => {
    useEffect(() => {
        document.title = documentTitle;
    }, [documentTitle]);

    return (
        <Box sx={rootSx}>
            <Box
                component="aside"
                sx={{
                    flex: '1 1 520px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '32px',
                    bgcolor: '#111936',
                    color: '#ffffff',
                    p: '40px 56px'
                }}
            >
                <Brand />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: 440 }}>
                    <Illustration />
                    <Box component="h2" sx={{ m: 0, fontSize: 34, lineHeight: 1.35 }}>
                        多租戶後台管理系統
                    </Box>
                    <Box component="p" sx={{ m: 0, fontSize: 16, lineHeight: 1.7, color: '#bdc8f0' }}>
                        各企業以企業名稱進入自己的工作空間，帳號、部門、角色與選單彼此獨立。
                    </Box>
                </Box>
                <Box sx={{ fontSize: 13, color: '#8492c4' }}>Copyright © 2024 Simple Admin</Box>
            </Box>
            <Box component="main" sx={{ flex: '1 1 480px', display: 'flex', alignItems: 'center', justifyContent: 'center', p: '32px 20px' }}>
                <Box
                    sx={{
                        boxSizing: 'border-box',
                        width: '100%',
                        maxWidth: 440,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px',
                        p: '36px',
                        bgcolor: 'var(--auth-paper)',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '12px'
                    }}
                >
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <Box component="h1" sx={{ m: 0, fontSize: 26 }}>
                            {title}
                        </Box>
                        <Box component="p" sx={{ m: 0, fontSize: 14, color: 'var(--auth-sub)' }}>
                            {subtitle}
                        </Box>
                    </Box>
                    {children}
                </Box>
            </Box>
        </Box>
    );
};

export default AuthLayout;
