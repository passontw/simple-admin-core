import { Box, Typography } from '@mui/material';

const Logo = () => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true">
            <rect width="36" height="36" rx="10" fill="#673ab7" />
            <path d="M10 27 18 9l8 18M13.5 20h9" fill="none" stroke="#ffffff" strokeWidth="3" />
        </svg>
        <Typography variant="h3" component="span" noWrap sx={{ color: 'inherit' }}>
            Simple Admin
        </Typography>
    </Box>
);

export default Logo;
