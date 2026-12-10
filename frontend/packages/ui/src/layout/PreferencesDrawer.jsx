import { Box, Button, ButtonBase, Drawer, IconButton, Stack, Switch, ToggleButton, ToggleButtonGroup, Typography, FormControlLabel } from '@mui/material';
import { IconCheck, IconX } from '@tabler/icons-react';

import { PRIMARY_PRESETS } from '../themes';

const MODES = [
    { value: 'light', label: '淺色' },
    { value: 'dark', label: '深色' },
    { value: 'system', label: '跟隨系統' }
];

// 圓角選項（rem）
const RADII = [0, 0.25, 0.5, 0.75, 1];
const PIXELS_PER_REM = 16;

const Section = ({ title, children }) => (
    <Box>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>
            {title}
        </Typography>
        {children}
    </Box>
);

const Choice = ({ options, value, onChange, label }) => (
    <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        color="primary"
        aria-label={label}
        value={value}
        onChange={(_event, next) => next !== null && onChange(next)}
    >
        {options.map((option) => (
            <ToggleButton key={option.value} value={option.value}>
                {option.label}
            </ToggleButton>
        ))}
    </ToggleButtonGroup>
);

const PreferencesDrawer = ({ preferences, onChange, onCopy, onClearCache, onClose }) => (
    <Drawer anchor="right" open onClose={onClose} slotProps={{ paper: { sx: { width: 320, p: 2.5 } } }}>
        <Stack spacing={3}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h3">偏好設定</Typography>
                <IconButton aria-label="關閉" onClick={onClose}>
                    <IconX size="1.2rem" />
                </IconButton>
            </Stack>
            <Section title="主題模式">
                <Choice label="主題模式" options={MODES} value={preferences.mode} onChange={(mode) => onChange({ mode })} />
            </Section>
            <Box>
                {[
                    ['darkSidebar', '深色側邊欄'],
                    ['darkHeader', '深色頂欄']
                ].map(([key, label]) => (
                    <FormControlLabel
                        key={key}
                        sx={{ display: 'flex' }}
                        label={label}
                        control={<Switch checked={preferences[key]} onChange={(event) => onChange({ [key]: event.target.checked })} />}
                    />
                ))}
            </Box>
            <Section title="內建主題色">
                <Stack direction="row" useFlexGap spacing={1.5} sx={{ flexWrap: 'wrap' }}>
                    {Object.entries(PRIMARY_PRESETS).map(([key, preset]) => (
                        <ButtonBase
                            key={key}
                            aria-label={preset.label}
                            aria-pressed={preferences.primary === key}
                            title={preset.label}
                            onClick={() => onChange({ primary: key })}
                            sx={{ width: 36, height: 36, borderRadius: '50%', bgcolor: preset.main, color: '#ffffff' }}
                        >
                            {preferences.primary === key && <IconCheck size="1.1rem" />}
                        </ButtonBase>
                    ))}
                </Stack>
            </Section>
            <Section title="圓角">
                <Choice
                    label="圓角"
                    options={RADII.map((rem) => ({ value: rem * PIXELS_PER_REM, label: String(rem) }))}
                    value={preferences.borderRadius}
                    onChange={(borderRadius) => onChange({ borderRadius })}
                />
            </Section>
            <Section title="快捷鍵">
                <Typography variant="body2">搜尋功能：Cmd/Ctrl + K</Typography>
            </Section>
            <Stack spacing={1}>
                <Button variant="contained" onClick={onCopy}>
                    複製偏好設定
                </Button>
                <Button variant="outlined" color="error" onClick={onClearCache}>
                    清空快取並登出
                </Button>
            </Stack>
        </Stack>
    </Drawer>
);

export default PreferencesDrawer;
