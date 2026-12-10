import { Link } from 'react-router';
import { Button, Stack, Typography } from '@mui/material';
import { MainCard } from '@sa/ui';

const NoAccessView = () => (
    <MainCard contentSX={{ py: 8 }}>
        <Stack spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center' }}>
            <Typography variant="h2">目前套餐未包含此功能</Typography>
            <Typography variant="body2">請聯絡平台管理員調整套餐。</Typography>
            <Button component={Link} to="/dashboard" variant="contained">
                返回控制台
            </Button>
        </Stack>
    </MainCard>
);

export default NoAccessView;
