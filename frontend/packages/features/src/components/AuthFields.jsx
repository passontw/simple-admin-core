import { useFormikContext } from 'formik';
import { Box, Button, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { FormField } from '@sa/ui';

import { AUTH_MODES } from '../utils/authModes';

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

/** 傳送目標的欄位名稱 */
const SEND_TARGETS = { phone: 'phoneNumber', email: 'email' };

/** 帳號模式顯示圖形驗證碼（示範固定值），手機與信箱模式可寄送驗證碼 */
export const CodeField = ({ mode, captcha, onSend }) => {
    const { values } = useFormikContext();
    const target = SEND_TARGETS[mode];

    return (
        <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start' }}>
            <FormField field={{ name: 'captcha', label: '驗證碼', required: true }} />
            {target ? (
                <Button variant="outlined" onClick={() => onSend(mode, values[target])} sx={{ flexShrink: 0, width: 132, height: 40 }}>
                    取得驗證碼
                </Button>
            ) : (
                <Button
                    variant="outlined"
                    aria-label="圖形驗證碼"
                    title="示範用固定驗證碼"
                    sx={{ flexShrink: 0, width: 132, height: 40, borderStyle: 'dashed', letterSpacing: 6, fontSize: '1.1rem' }}
                >
                    {captcha}
                </Button>
            )}
        </Box>
    );
};
