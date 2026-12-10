import { useState } from 'react';
import { Box, Button, Dialog, Stack, TextField, Typography } from '@mui/material';

/** onUnlock(password) 回傳 Promise，密碼錯誤時 reject */
const LockScreen = ({ onUnlock, onLogout }) => {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const submit = async (event) => {
        event.preventDefault();
        try {
            await onUnlock(password);
        } catch (failure) {
            setError(failure.message);
        }
    };

    return (
        <Dialog
            open
            fullScreen
            aria-label="畫面已鎖定"
            sx={{ zIndex: (theme) => theme.zIndex.tooltip + 1 }}
            slotProps={{ paper: { sx: { bgcolor: '#111936', color: '#ffffff', alignItems: 'center', justifyContent: 'center' } } }}
        >
            <Box component="form" onSubmit={submit} sx={{ width: 300, textAlign: 'center' }}>
                <Stack spacing={2}>
                    <Typography variant="h2" sx={{ color: 'inherit' }}>
                        畫面已鎖定
                    </Typography>
                    <Typography variant="body1" sx={{ color: 'inherit' }}>
                        請輸入登入密碼解鎖
                    </Typography>
                    <TextField
                        autoFocus
                        size="small"
                        type="password"
                        placeholder="鎖定密碼"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        error={Boolean(error)}
                        helperText={error}
                        slotProps={{ htmlInput: { 'aria-label': '鎖定密碼' } }}
                        sx={{ '& .MuiOutlinedInput-root, & input': { bgcolor: '#ffffff', color: '#121926' } }}
                    />
                    <Button type="submit" variant="contained">
                        解鎖
                    </Button>
                    <Button color="inherit" onClick={onLogout}>
                        返回登入
                    </Button>
                </Stack>
            </Box>
        </Dialog>
    );
};

export default LockScreen;
