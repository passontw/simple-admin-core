import { useId } from 'react';
import { Box } from '@mui/material';

import Overlay from './Overlay';
import { PRIMARY_PRESETS } from '../themes';
import { buttonSx, designSx, iconButtonSx, primaryButtonSx } from './designSx';

// 設計稿的分頁只切換選取狀態，內容固定
const TABS = ['外觀', '版面', '快捷鍵', '通用'];

const MODES = [
    { value: 'light', label: '淺色' },
    { value: 'dark', label: '深色' },
    { value: 'system', label: '跟隨系統' }
];

const SWITCH_OPTIONS = [
    { value: false, label: '關' },
    { value: true, label: '開' }
];

const THEME_OPTIONS = Object.entries(PRIMARY_PRESETS).map(([value, { label }]) => ({ value, label }));

// 圓角選項（rem）
const PIXELS_PER_REM = 16;
const RADIUS_OPTIONS = [0, 0.25, 0.5, 0.75, 1].map((rem) => ({ value: rem * PIXELS_PER_REM, label: String(rem) }));

const RadioGroup = ({ title, options, value, onChange }) => {
    const name = useId();

    return (
        <Box component="fieldset" sx={{ border: 0, m: 0, p: 0 }}>
            <Box component="legend" sx={{ fontSize: 13, fontWeight: 500, p: 0 }}>
                {title}
            </Box>
            <Box sx={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {options.map((option) => (
                    <Box component="label" key={option.label} sx={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: 40 }}>
                        <input
                            type="radio"
                            name={name}
                            {...(onChange
                                ? { checked: value === option.value, onChange: () => onChange(option.value) }
                                : { defaultChecked: value === option.value })}
                        />
                        {option.label}
                    </Box>
                ))}
            </Box>
        </Box>
    );
};

const PreferencesDrawer = ({ container, preferences, onChange, onCopy, onClearCache, onClose }) => (
    <Overlay
        container={container}
        onClose={onClose}
        role="dialog"
        aria-label="偏好設定"
        sx={[
            designSx,
            {
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                width: 340,
                // 需高於 designSx 的 revert
                '&&': { boxSizing: 'border-box' },
                p: '20px',
                bgcolor: 'var(--ui-card)',
                borderLeft: '1px solid var(--ui-line)',
                boxShadow: '-12px 0 32px rgba(18,25,38,.18)',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                outline: 'none'
            }
        ]}
    >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box component="h2" sx={{ m: 0, fontSize: 18 }}>
                偏好設定
            </Box>
            <Box component="button" type="button" aria-label="關閉" onClick={onClose} sx={[iconButtonSx, { fontSize: 22 }]}>
                ×
            </Box>
        </Box>
        <RadioGroup title={TABS.join(' / ')} options={TABS.map((tab) => ({ value: tab, label: tab }))} value={TABS[0]} />
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
            {MODES.map((mode) => (
                <Box
                    component="button"
                    type="button"
                    key={mode.value}
                    aria-pressed={preferences.mode === mode.value}
                    onClick={() => onChange({ mode: mode.value })}
                    sx={buttonSx}
                >
                    {mode.label}
                </Box>
            ))}
        </Box>
        <RadioGroup
            title="深色側邊欄"
            options={SWITCH_OPTIONS}
            value={preferences.darkSidebar}
            onChange={(darkSidebar) => onChange({ darkSidebar })}
        />
        <RadioGroup
            title="深色頂欄"
            options={SWITCH_OPTIONS}
            value={preferences.darkHeader}
            onChange={(darkHeader) => onChange({ darkHeader })}
        />
        <RadioGroup title="內建主題色" options={THEME_OPTIONS} value={preferences.primary} onChange={(primary) => onChange({ primary })} />
        <RadioGroup
            title="圓角"
            options={RADIUS_OPTIONS}
            value={preferences.borderRadius}
            onChange={(borderRadius) => onChange({ borderRadius })}
        />
        <Box sx={{ display: 'flex', gap: '8px' }}>
            <Box component="button" type="button" onClick={onCopy} sx={primaryButtonSx}>
                複製偏好設定
            </Box>
            <Box component="button" type="button" onClick={onClearCache} sx={buttonSx}>
                清空快取並登出
            </Box>
        </Box>
    </Overlay>
);

export default PreferencesDrawer;
