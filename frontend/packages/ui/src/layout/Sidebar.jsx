import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Box, Collapse, Drawer, List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { IconChevronDown, IconChevronUp, IconPoint } from '@tabler/icons-react';

export const DRAWER_WIDTH = 260;
export const HEADER_HEIGHT = 64;

const NavItem = ({ item, level, onNavigate }) => {
    const { pathname } = useLocation();
    const Icon = item.icon ?? IconPoint;
    const selected = pathname === item.path || pathname.startsWith(`${item.path}/`);

    return (
        <ListItemButton
            component={Link}
            to={item.path}
            selected={selected}
            aria-current={selected ? 'page' : undefined}
            onClick={onNavigate}
            sx={{ borderRadius: 1, mb: 0.5, pl: 1 + level * 2 }}
        >
            <ListItemIcon>
                <Icon stroke={1.5} size="1.3rem" />
            </ListItemIcon>
            <ListItemText primary={item.title} />
        </ListItemButton>
    );
};

const NavGroup = ({ item, onNavigate }) => {
    const [open, setOpen] = useState(true);
    const Icon = item.icon ?? IconPoint;

    return (
        <>
            <ListItemButton onClick={() => setOpen(!open)} aria-expanded={open} sx={{ borderRadius: 1, mb: 0.5, pl: 1 }}>
                <ListItemIcon>
                    <Icon stroke={1.5} size="1.3rem" />
                </ListItemIcon>
                <ListItemText primary={item.title} />
                {open ? <IconChevronUp size="1rem" /> : <IconChevronDown size="1rem" />}
            </ListItemButton>
            <Collapse in={open} unmountOnExit>
                {item.children.map((child) => (
                    <NavItem key={child.path} item={child} level={1} onNavigate={onNavigate} />
                ))}
            </Collapse>
        </>
    );
};

/** 桌面版為固定側欄（可收合），小螢幕為覆蓋式抽屜 */
const Sidebar = ({ items, brand, permanent, open, onClose }) => (
    <Box component="nav" aria-label="主選單" sx={{ flexShrink: 0, width: permanent && open ? DRAWER_WIDTH : 0 }}>
        <Drawer
            variant={permanent ? 'persistent' : 'temporary'}
            open={open}
            onClose={onClose}
            slotProps={{
                paper: {
                    sx: {
                        width: DRAWER_WIDTH,
                        bgcolor: 'background.paper',
                        color: 'text.primary',
                        borderRight: '1px solid',
                        borderColor: 'divider',
                        top: permanent ? HEADER_HEIGHT : 0,
                        height: permanent ? `calc(100% - ${HEADER_HEIGHT}px)` : '100%'
                    }
                }
            }}
        >
            {!permanent && <Box sx={{ p: 2 }}>{brand}</Box>}
            <List sx={{ px: 1.5 }}>
                {items.map((item) =>
                    item.children ? (
                        <NavGroup key={item.title} item={item} onNavigate={permanent ? undefined : onClose} />
                    ) : (
                        <NavItem key={item.path} item={item} level={0} onNavigate={permanent ? undefined : onClose} />
                    )
                )}
            </List>
        </Drawer>
    </Box>
);

export default Sidebar;
