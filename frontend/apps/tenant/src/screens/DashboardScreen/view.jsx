import { Link } from 'react-router';
import { Box } from '@mui/material';
import { DashboardScreen } from '@sa/features';
import { accentLinkSx } from '@sa/ui';

import { useFeatures } from '../../components/useFeatures';
import { PLATFORM_ONLY_PATHS } from '../../menu-items';

const note = (
    <>
        快捷導航只列出目前套餐授權的功能。
        <Box component={Link} to={PLATFORM_ONLY_PATHS[0]} sx={accentLinkSx}>
            查看直接開啟未授權網址時的提示頁
        </Box>
    </>
);

const DashboardView = () => <DashboardScreen links={useFeatures()} note={note} />;

export default DashboardView;
