import { useFormikContext } from 'formik';
import { Box, Button, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { MOCK_CAPTCHA, useApi } from '@sa/core';
import { FormField, useNotify } from '@sa/ui';

import { AUTH_MODES } from './modes';

export const ModeTabs = ({ modes = AUTH_MODES, value, onChange }) => (
    <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        color="primary"
        aria-label="驗證方式"
        value={value}
        onChange={(_event, next) => next && onChange(next)}
    >
        {modes.map((mode) => (
            <ToggleButton key={mode.value} value={mode.value}>
                {mode.label}
            </ToggleButton>
        ))}
    </ToggleButtonGroup>
);

const SEND_TARGETS = {
    phone: { name: 'phoneNumber', label: '手機號碼', send: 'getSmsCaptcha' },
    email: { name: 'email', label: '電子信箱', send: 'getEmailCaptcha' }
};

/** 帳號模式顯示圖形驗證碼（示範固定值），手機與信箱模式可寄送驗證碼 */
export const CodeField = ({ mode }) => {
    const api = useApi();
    const notify = useNotify();
    const { values } = useFormikContext();
    const target = SEND_TARGETS[mode];

    const send = async () => {
        const value = values[target.name];
        if (!value) {
            notify.error(`請先輸入${target.label}`);
            return;
        }
        await api.auth[target.send](value);
        notify.success(`驗證碼已送出（示範固定值 ${MOCK_CAPTCHA}）`);
    };

    return (
        <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start' }}>
            <FormField field={{ name: 'captcha', label: '驗證碼', required: true }} />
            {target ? (
                <Button variant="outlined" onClick={send} sx={{ flexShrink: 0, width: 132, height: 40 }}>
                    取得驗證碼
                </Button>
            ) : (
                <Button
                    variant="outlined"
                    aria-label="圖形驗證碼"
                    title="示範用固定驗證碼"
                    sx={{ flexShrink: 0, width: 132, height: 40, borderStyle: 'dashed', letterSpacing: 6, fontSize: '1.1rem' }}
                >
                    {MOCK_CAPTCHA}
                </Button>
            )}
        </Box>
    );
};
