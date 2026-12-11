import { Box } from '@mui/material';

import { iconButtonSx } from '../layout/designSx';

/** 列操作按鈕。tone: 'primary' | 'danger' */
export const ActionButton = ({ label, icon: Icon, tone = 'primary', ...others }) => (
    <Box
        component="button"
        type="button"
        aria-label={label}
        title={label}
        sx={[iconButtonSx, { color: tone === 'danger' ? '#c62828' : 'var(--ui-accent)', textDecoration: 'none' }]}
        {...others}
    >
        <Icon size={18} stroke={1.8} />
    </Box>
);

const TAG_COLORS = {
    positive: { color: '#1b5e20', bgcolor: '#e8f5e9' },
    negative: { color: '#8e0000', bgcolor: '#ffebee' }
};

export const Tag = ({ positive, children }) => (
    <Box component="span" sx={[{ p: '3px 10px', borderRadius: '6px', fontSize: 12 }, TAG_COLORS[positive ? 'positive' : 'negative']]}>
        {children}
    </Box>
);

export const StatusSwitch = ({ label, checked, onChange }) => (
    <Box
        component="button"
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        sx={{
            minHeight: 32,
            minWidth: 72,
            border: 0,
            borderRadius: '16px',
            font: 'inherit',
            fontSize: 13,
            cursor: 'pointer',
            bgcolor: checked ? 'var(--ui-accent)' : '#697586',
            color: '#ffffff'
        }}
    >
        {checked ? '啟用' : '停用'}
    </Box>
);
