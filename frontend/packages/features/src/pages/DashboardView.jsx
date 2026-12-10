import { Link } from 'react-router';
import { Box, ButtonBase, Typography } from '@mui/material';
import { MainCard } from '@sa/ui';

const VERSION = 'Simple Admin Tenant v1.8.6';

const DashboardView = ({ links, note }) => (
    <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' } }}>
        <MainCard title="系統版本">
            <Typography variant="body1">{VERSION}</Typography>
        </MainCard>
        <MainCard title="快捷導航">
            <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}>
                {links.map((link) => (
                    <ButtonBase
                        key={link.path}
                        component={Link}
                        to={link.path}
                        sx={{ minHeight: 88, border: '1px solid', borderColor: 'divider', borderRadius: 2, typography: 'subtitle1' }}
                    >
                        {link.title}
                    </ButtonBase>
                ))}
            </Box>
            {note && (
                <Typography variant="caption" component="p" sx={{ mt: 1.5 }}>
                    {note}
                </Typography>
            )}
        </MainCard>
    </Box>
);

export default DashboardView;
