import { alpha, createTheme } from '@mui/material/styles';

import colors from './colors';
import componentStyleOverrides from './compStyleOverride';
import themePalette from './palette';
import themeTypography from './typography';

/** accent 為深色模式使用的較亮主色 */
export const PRIMARY_PRESETS = {
    blue: { label: '預設藍', main: '#1565c0', dark: '#0d47a1', accent: '#90caf9', soft: '#e3f2fd' },
    violet: { label: '紫羅蘭', main: '#5e35b1', dark: '#4527a0', accent: '#b39ddb' },
    pink: { label: '櫻花粉', main: '#c2185b', dark: '#880e4f', accent: '#f48fb1' },
    lemon: { label: '檸檬黃', main: '#8d6e00', dark: '#6d5500', accent: '#ffd54f' },
    sky: { label: '天藍', main: '#0277bd', dark: '#01579b', accent: '#81d4fa' },
    green: { label: '淺綠', main: '#2e7d32', dark: '#1b5e20', accent: '#a5d6a7' }
};

const DEFAULT_RADIUS = 12;

const lightSurface = {
    heading: colors.grey900,
    paper: colors.paper,
    backgroundDefault: colors.paper,
    background: colors.primaryLight,
    darkTextPrimary: colors.grey700,
    darkTextSecondary: colors.grey500,
    textDark: colors.grey900,
    divider: colors.grey200,
    inputBackground: colors.grey50
};

const darkSurface = {
    heading: colors.darkTextTitle,
    paper: colors.darkPaper,
    backgroundDefault: colors.darkPaper,
    background: colors.darkBackground,
    darkTextPrimary: colors.darkTextPrimary,
    darkTextSecondary: colors.darkTextSecondary,
    textDark: colors.darkTextTitle,
    divider: colors.darkLevel1,
    inputBackground: colors.darkLevel2
};

/**
 * @param {object} customization mode ('light' | 'dark')、primary（PRIMARY_PRESETS 的鍵）、borderRadius（px，null 表示預設）
 */
export const createAppTheme = ({ mode = 'light', primary = 'blue', borderRadius } = {}) => {
    const isDark = mode === 'dark';
    const surface = isDark ? darkSurface : lightSurface;
    const preset = PRIMARY_PRESETS[primary] ?? PRIMARY_PRESETS.blue;
    const main = isDark ? preset.accent : preset.main;
    const tint = alpha(main, isDark ? 0.2 : 0.1);

    const themeOption = {
        ...surface,
        colors: { ...colors, primaryMain: main, primaryDark: preset.dark, grey50: surface.inputBackground },
        menuSelected: isDark ? colors.darkTextTitle : preset.dark,
        menuSelectedBack: tint,
        customization: { navType: mode, borderRadius: borderRadius ?? DEFAULT_RADIUS, fontFamily: `'Roboto', 'Noto Sans TC', sans-serif` }
    };

    const palette = themePalette(themeOption);
    palette.primary = { main, dark: isDark ? preset.main : preset.dark, light: tint, contrastText: isDark ? colors.darkPaper : '#ffffff' };
    palette.divider = surface.divider;

    const theme = createTheme({
        palette,
        shape: { borderRadius: 4 },
        typography: themeTypography(themeOption)
    });
    theme.components = componentStyleOverrides(themeOption);
    // 版面框架依設計稿取色：深色模式沿用淺色模式的主色
    theme.accent = { main: preset.main, hover: preset.dark, soft: preset.soft ?? alpha(preset.main, 0.1) };

    return theme;
};
