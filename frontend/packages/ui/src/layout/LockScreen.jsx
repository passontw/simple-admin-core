import { useId, useState } from 'react';
import { Box } from '@mui/material';

import Overlay from './Overlay';
import focusOnMount from './focusOnMount';
import { designSx, inputSx, primaryButtonSx } from './designSx';

/** error 為解鎖失敗訊息。不提供 onClose，只能解鎖或返回登入 */
const LockScreen = ({ container, error, onUnlock, onLogout }) => {
    const [password, setPassword] = useState('');
    const id = useId();

    const submit = (event) => {
        event.preventDefault();
        onUnlock(password);
    };

    return (
        <Overlay
            container={container}
            // 需蓋過通知訊息與其他對話框
            zIndex={(theme) => theme.zIndex.tooltip + 1}
            role="dialog"
            aria-label="畫面已鎖定"
            sx={[
                designSx,
                {
                    position: 'absolute',
                    inset: 0,
                    bgcolor: '#111936',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    outline: 'none'
                }
            ]}
        >
            <Box
                component="form"
                onSubmit={submit}
                sx={{ display: 'flex', flexDirection: 'column', gap: '12px', width: 300, textAlign: 'center', m: 0 }}
            >
                <Box component="h2" sx={{ m: 0, fontSize: 24 }}>
                    畫面已鎖定
                </Box>
                <Box component="label" htmlFor={id} sx={{ fontSize: 13 }}>
                    鎖定密碼
                </Box>
                <Box
                    component="input"
                    id={id}
                    type="password"
                    ref={focusOnMount}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-invalid={Boolean(error)}
                    sx={inputSx}
                />
                {error && (
                    <Box role="alert" sx={{ fontSize: 13, color: '#ef9a9a' }}>
                        {error}
                    </Box>
                )}
                <Box component="button" type="submit" sx={primaryButtonSx}>
                    解鎖
                </Box>
                <Box
                    component="a"
                    href="/login"
                    onClick={(event) => {
                        event.preventDefault();
                        onLogout();
                    }}
                    sx={{ color: '#90caf9', minHeight: 40, textDecoration: 'none' }}
                >
                    返回登入
                </Box>
            </Box>
        </Overlay>
    );
};

export default LockScreen;
