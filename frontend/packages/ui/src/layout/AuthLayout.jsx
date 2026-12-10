import { Box, Stack, Typography } from '@mui/material';

import MainCard from '../components/MainCard';
import Logo from './Logo';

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

/** 未登入頁面：左側品牌說明、右側表單卡片 */
const AuthLayout = ({ title, subtitle, children }) => (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: (theme) => theme.typography.mainContent.backgroundColor }}>
        <Box
            component="aside"
            sx={{
                display: { xs: 'none', md: 'flex' },
                flex: '1 1 52%',
                flexDirection: 'column',
                justifyContent: 'space-between',
                bgcolor: '#111936',
                color: '#ffffff',
                p: '40px 56px'
            }}
        >
            <Logo />
            <Stack spacing={3.5} sx={{ maxWidth: 440 }}>
                <Illustration />
                <Typography variant="h1" component="p" sx={{ color: 'inherit' }}>
                    多租戶後台管理系統
                </Typography>
                <Typography sx={{ color: '#bdc8f0', lineHeight: 1.7 }}>
                    各企業以企業名稱進入自己的工作空間，帳號、部門、角色與選單彼此獨立。
                </Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: '#8492c4' }}>
                Copyright © 2024 Simple Admin
            </Typography>
        </Box>
        <Box component="main" sx={{ flex: '1 1 48%', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
            <MainCard sx={{ width: '100%', maxWidth: 440 }} contentSX={{ p: { xs: 3, sm: 4.5 } }}>
                <Stack spacing={2}>
                    <Box>
                        <Typography variant="h2" component="h1">
                            {title}
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 0.75 }}>
                            {subtitle}
                        </Typography>
                    </Box>
                    {children}
                </Stack>
            </MainCard>
        </Box>
    </Box>
);

export default AuthLayout;
