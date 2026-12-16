import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Box } from '@mui/material';

import { currentRowSx, designSx, rowSx } from './designSx';

const NavItem = ({ item, nested }) => {
    const { pathname } = useLocation();
    const selected = pathname === item.path;

    return (
        <Box
            component={Link}
            to={item.path}
            aria-current={selected ? 'page' : undefined}
            sx={{
                ...rowSx,
                ...(nested && { pl: '28px' }),
                ...(selected && currentRowSx)
            }}
        >
            {item.title}
        </Box>
    );
};

const NavGroup = ({ item }) => {
    const [open, setOpen] = useState(true);

    return (
        <>
            <Box
                component="button"
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    minHeight: 40,
                    p: '0 12px',
                    border: 0,
                    bgcolor: 'transparent',
                    font: 'inherit',
                    fontSize: 14,
                    color: 'var(--ui-text)',
                    cursor: 'pointer'
                }}
            >
                {item.title}
                <span aria-hidden="true">▾</span>
            </Box>
            {open && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {item.children.map((child) => (
                        <NavItem key={child.path} item={child} nested />
                    ))}
                </Box>
            )}
        </>
    );
};

/** 寬度不足時與內容區上下排列 */
const Sidebar = ({ items, version }) => (
    <Box
        component="aside"
        aria-label="主選單"
        sx={[
            designSx,
            {
                flex: '1 0 232px',
                maxWidth: 232,
                // 需高於 designSx 的 revert
                '&&': { boxSizing: 'border-box' },
                bgcolor: 'var(--ui-card)',
                borderRight: '1px solid var(--ui-line)',
                p: '16px 12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px'
            }
        ]}
    >
        <Box sx={{ fontSize: 20, fontWeight: 700, p: '0 12px 8px' }}>Simple Admin</Box>
        {version && (
            <Box sx={{ fontSize: 11, color: 'var(--ui-text-muted, #888)', p: '0 12px 12px' }}>{version}</Box>
        )}
        {items.map((item) => (item.children ? <NavGroup key={item.title} item={item} /> : <NavItem key={item.path} item={item} />))}
    </Box>
);

export default Sidebar;
