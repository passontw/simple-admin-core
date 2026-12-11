import { Link } from 'react-router';
import { Box } from '@mui/material';
import { designSx, panelSx, primaryButtonSx } from '@sa/ui';

const NoAccessView = () => (
    <Box component="section" sx={[designSx, panelSx, { p: '64px 24px', textAlign: 'center', gap: '12px', alignItems: 'center' }]}>
        <Box component="h2" sx={{ m: 0 }}>
            目前套餐未包含此功能
        </Box>
        <Box component="p" sx={{ m: 0, color: 'var(--ui-sub)' }}>
            請聯絡平台管理員調整套餐。
        </Box>
        <Box component={Link} to="/dashboard" sx={primaryButtonSx}>
            返回控制台
        </Box>
    </Box>
);

export default NoAccessView;
