import { Box } from '@mui/material';

import { buttonSx, designSx, panelSx } from './designSx';

const LANGUAGES = [
    { value: 'zh-TW', label: '繁體中文' },
    { value: 'zh-CN', label: '简体中文' },
    { value: 'en', label: 'English' }
];

const LanguageMenu = ({ language, onChange, onClose }) => (
    <Box
        role="group"
        aria-label="語言"
        sx={[designSx, panelSx, { position: 'absolute', top: 60, right: 96, p: '8px', gap: '4px', zIndex: 20 }]}
    >
        {LANGUAGES.map((option) => (
            <Box
                component="button"
                type="button"
                key={option.value}
                aria-pressed={language === option.value}
                onClick={() => {
                    onChange(option.value);
                    onClose();
                }}
                sx={buttonSx}
            >
                {option.label}
            </Box>
        ))}
    </Box>
);

export default LanguageMenu;
