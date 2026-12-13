import { useId } from 'react';
import { Link } from 'react-router';
import { useFormikContext } from 'formik';
import { Box } from '@mui/material';

import { AUTH_MODES } from '../utils/authModes';

// 樣式取自設計稿；--auth-* 由 AuthLayout 提供
const controlSx = {
    border: '1px solid var(--auth-border)',
    borderRadius: '8px',
    font: 'inherit',
    color: 'var(--auth-text)'
};

const inputSx = {
    ...controlSx,
    boxSizing: 'border-box',
    width: '100%',
    height: 46,
    p: '0 14px',
    fontSize: 15,
    bgcolor: 'var(--auth-input)',
    '&::placeholder': { color: 'var(--auth-sub)' },
    '&[aria-invalid="true"]': { borderColor: 'error.main' }
};

const outlineSx = {
    ...controlSx,
    boxSizing: 'border-box',
    minHeight: 46,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    p: '0 16px',
    fontSize: 14,
    bgcolor: 'var(--auth-paper)',
    cursor: 'pointer',
    textDecoration: 'none'
};

const submitSx = {
    minHeight: 46,
    border: 'none',
    borderRadius: '8px',
    font: 'inherit',
    fontSize: 16,
    fontWeight: 500,
    bgcolor: 'var(--auth-primary)',
    color: 'var(--auth-on-primary)',
    cursor: 'pointer',
    '&:disabled': { bgcolor: 'action.disabledBackground', color: 'action.disabled', cursor: 'default' }
};

const linkSx = {
    color: 'var(--auth-primary)',
    textDecoration: 'none',
    '&:hover': { color: 'var(--auth-primary-hover)' }
};

/** 直向排列的表單區塊 */
export const AuthPanel = ({ children }) => <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>{children}</Box>;

export const AuthSubmitButton = (props) => <Box component="button" type="submit" sx={submitSx} {...props} />;

export const AuthOutlineButton = ({ sx, ...props }) => <Box component="button" type="button" sx={{ ...outlineSx, ...sx }} {...props} />;

export const AuthOutlineLink = ({ to, children }) => (
    <Box component={Link} to={to} sx={outlineSx}>
        {children}
    </Box>
);

export const AuthTextLink = ({ to, sx, children }) => (
    <Box component={Link} to={to} sx={{ ...linkSx, ...sx }}>
        {children}
    </Box>
);

/** 頁尾的「提示文字 + 連結」 */
export const AuthFooterLink = ({ prompt, to, children }) => (
    <Box sx={{ textAlign: 'center', fontSize: 14 }}>
        {prompt}
        <AuthTextLink to={to} sx={{ display: 'inline-block', p: '12px 4px' }}>
            {children}
        </AuthTextLink>
    </Box>
);

/** 標籤在上的輸入框，action 為輸入框右側的按鈕 */
export const AuthTextField = ({ name, label, type = 'text', placeholder, action }) => {
    const id = useId();
    const errorId = `${id}-error`;
    const { values, errors, touched, handleChange, handleBlur } = useFormikContext();
    const error = touched[name] ? errors[name] : undefined;

    const input = (
        <Box
            component="input"
            id={id}
            name={name}
            type={type}
            placeholder={placeholder}
            required
            value={values[name]}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            sx={action ? { ...inputSx, flex: 1, minWidth: 0 } : inputSx}
        />
    );

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <Box component="label" htmlFor={id} sx={{ fontSize: 14, fontWeight: 500 }}>
                {label}
            </Box>
            {action ? (
                <Box sx={{ display: 'flex', gap: '10px' }}>
                    {input}
                    {action}
                </Box>
            ) : (
                input
            )}
            {error && (
                <Box id={errorId} sx={{ fontSize: 12, color: 'error.main' }}>
                    {error}
                </Box>
            )}
        </Box>
    );
};

export const ModeTabs = ({ modes = AUTH_MODES, value, onChange }) => (
    <Box
        role="group"
        aria-label="驗證方式"
        sx={{
            display: 'grid',
            gridTemplateColumns: `repeat(${modes.length}, minmax(0, 1fr))`,
            gap: '4px',
            p: '4px',
            bgcolor: 'var(--auth-soft)',
            borderRadius: '10px'
        }}
    >
        {modes.map((mode) => {
            const selected = mode.value === value;
            return (
                <Box
                    component="button"
                    type="button"
                    key={mode.value}
                    aria-pressed={selected}
                    onClick={() => onChange(mode.value)}
                    sx={{
                        minHeight: 44,
                        border: 'none',
                        borderRadius: '8px',
                        font: 'inherit',
                        fontSize: 14,
                        fontWeight: 500,
                        cursor: 'pointer',
                        bgcolor: selected ? 'var(--auth-paper)' : 'transparent',
                        color: selected ? 'var(--auth-primary)' : 'var(--auth-tab)'
                    }}
                >
                    {mode.label}
                </Box>
            );
        })}
    </Box>
);

/** 傳送目標的欄位名稱 */
const SEND_TARGETS = { phone: 'phoneNumber', email: 'email' };

/** 帳號模式顯示圖形驗證碼，手機與信箱模式可寄送驗證碼 */
export const CodeField = ({ mode, onSend, captchaAction }) => {
    const { values } = useFormikContext();
    const target = SEND_TARGETS[mode];

    return (
        <AuthTextField
            name="captcha"
            label="驗證碼"
            placeholder="請輸入驗證碼"
            action={
                target ? (
                    <AuthOutlineButton onClick={() => onSend(mode, values[target])} sx={{ width: 132 }}>
                        取得驗證碼
                    </AuthOutlineButton>
                ) : (
                    captchaAction || (
                        <AuthOutlineButton sx={{ width: 132, borderStyle: 'dashed' }}>
                            圖形驗證碼
                        </AuthOutlineButton>
                    )
                )
            }
        />
    );
};
