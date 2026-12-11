import { useState } from 'react';
import { Box } from '@mui/material';

import DesignDialog, { DialogButton, DialogFooter } from './DesignDialog';

/** onConfirm(done)：作業完成後呼叫 done 關閉對話框 */
const ConfirmDialog = ({ title, text, confirmText = '確認', danger = false, onConfirm, onClose }) => {
    const [busy, setBusy] = useState(false);

    const confirm = () => {
        setBusy(true);
        onConfirm(onClose);
    };

    return (
        <DesignDialog title={title} onClose={onClose}>
            <Box component="p" sx={{ m: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--ui-sub)' }}>
                {text}
            </Box>
            <DialogFooter>
                <DialogButton onClick={onClose}>取消</DialogButton>
                <DialogButton variant={danger ? 'danger' : 'primary'} disabled={busy} onClick={confirm}>
                    {confirmText}
                </DialogButton>
            </DialogFooter>
        </DesignDialog>
    );
};

export default ConfirmDialog;
