import { useEffect } from 'react';
import { Link } from 'react-router';
import { Box } from '@mui/material';
import { designSx } from '@sa/ui';

const cardSx = {
    bgcolor: 'var(--ui-card)',
    border: '1px solid var(--ui-line)',
    borderRadius: '12px',
    p: '20px'
};

const navLinkSx = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    bgcolor: 'var(--ui-card)',
    border: '1px solid var(--ui-line)',
    borderRadius: '12px',
    minHeight: '88px',
    fontSize: 15,
    fontWeight: 500,
    color: 'inherit',
    textDecoration: 'none',
    '&:hover': { bgcolor: 'var(--ui-active)' }
};

const DashboardView = ({ onLoad, links, note }) => {
    useEffect(() => {
        onLoad();
    }, [onLoad]);

    return (
        <Box sx={[designSx, { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px', alignItems: 'start' }]}>
            <Box component="section" sx={cardSx}>
                <Box component="h2" sx={{ m: '0 0 12px', fontSize: 16 }}>
                    系統版本
                </Box>
                <Box sx={{ fontSize: 14 }}>Simple Admin Tenant v1.8.6</Box>
            </Box>
            <Box component="section" sx={cardSx}>
                <Box component="h2" sx={{ m: '0 0 12px', fontSize: 16 }}>
                    快捷導航
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px' }}>
                    {links?.map(({ path, title }) => (
                        <Box key={path} component={Link} to={path} sx={navLinkSx}>
                            {title}
                        </Box>
                    ))}
                </Box>
                {note && (
                    <Box sx={{ mt: '12px', fontSize: 13, color: 'var(--ui-sub)' }}>
                        {note}
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default DashboardView;
