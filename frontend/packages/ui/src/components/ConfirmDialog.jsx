import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

const ConfirmDialog = ({ title, text, confirmText = '確認', danger = false, onConfirm, onClose }) => {
    const [busy, setBusy] = useState(false);

    const confirm = async () => {
        setBusy(true);
        await onConfirm();
        onClose();
    };

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="xs">
            <DialogTitle variant="h3">{title}</DialogTitle>
            <DialogContent>
                <DialogContentText>{text}</DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>取消</Button>
                <Button variant="contained" color={danger ? 'error' : 'primary'} disabled={busy} onClick={confirm}>
                    {confirmText}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ConfirmDialog;
