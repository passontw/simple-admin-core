// 樣式取自設計稿，供版面框架、認證頁面與清單頁使用

/** CssBaseline 讓子孫繼承 border-box、行高與字型平滑，還原為設計稿依賴的瀏覽器預設值 */
export const browserDefaultsSx = (theme) => ({
    '&, & :where(*)': { boxSizing: 'revert' },
    fontFamily: theme.typography.fontFamily,
    fontSize: 16,
    fontWeight: 400,
    lineHeight: 'normal',
    letterSpacing: 'normal',
    WebkitFontSmoothing: 'auto',
    MozOsxFontSmoothing: 'auto'
});

/** 設計稿的色彩變數，隨元件所在的主題切換深淺色 */
export const designVarsSx = (theme) => ({
    '--ui-bg': theme.typography.mainContent.backgroundColor,
    '--ui-card': theme.palette.background.paper,
    '--ui-line': theme.palette.divider,
    '--ui-field': theme.palette.grey[500],
    '--ui-text': theme.palette.text.dark,
    '--ui-sub': theme.palette.mode === 'dark' ? theme.palette.text.primary : '#4b5565',
    '--ui-active': theme.accent.soft,
    '--ui-accent': theme.accent.main,
    '--ui-accent-hover': theme.accent.hover
});

export const designSx = (theme) => ({ ...designVarsSx(theme), ...browserDefaultsSx(theme), color: 'var(--ui-text)' });

export const panelSx = {
    bgcolor: 'var(--ui-card)',
    border: '1px solid var(--ui-line)',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    outline: 'none'
};

export const panelShadow = '0 12px 32px rgba(18,25,38,.18)';

export const buttonSx = {
    minHeight: 40,
    boxSizing: 'border-box',
    p: '0 16px',
    border: '1px solid var(--ui-line)',
    borderRadius: '8px',
    font: 'inherit',
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    bgcolor: 'var(--ui-card)',
    color: 'var(--ui-text)',
    textDecoration: 'none'
};

export const primaryButtonSx = { ...buttonSx, border: 0, bgcolor: 'var(--ui-accent)', color: '#ffffff' };

export const dangerButtonSx = { ...primaryButtonSx, bgcolor: '#c62828' };

export const iconButtonSx = {
    width: 40,
    height: 40,
    p: 0,
    border: 0,
    borderRadius: '8px',
    bgcolor: 'transparent',
    color: 'var(--ui-text)',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center'
};

export const inputSx = {
    height: 42,
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    border: '1px solid var(--ui-field)',
    borderRadius: '8px',
    p: '0 12px',
    font: 'inherit',
    fontSize: 14,
    bgcolor: 'var(--ui-card)',
    color: 'var(--ui-text)'
};

/** 側欄、搜尋結果與帳號選單的連結列 */
export const rowSx = {
    display: 'flex',
    alignItems: 'center',
    minHeight: 40,
    p: '0 12px',
    borderRadius: '8px',
    fontSize: 14,
    color: 'var(--ui-text)',
    textDecoration: 'none'
};

/** 目前頁面對應的連結列 */
export const currentRowSx = { color: 'var(--ui-accent)', bgcolor: 'var(--ui-active)' };

export const accentLinkSx = {
    color: 'var(--ui-accent)',
    textDecoration: 'none',
    '&:hover': { color: 'var(--ui-accent-hover)' }
};
