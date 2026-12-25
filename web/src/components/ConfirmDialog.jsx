import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

const ConfirmDialog = ({ open, title, message, onConfirm, onCancel }) => (
  <Dialog open={open} onClose={onCancel}>
    <DialogTitle>{title}</DialogTitle>
    <DialogContent>
      <DialogContentText>{message}</DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button onClick={onCancel}>取消</Button>
      <Button color="error" variant="contained" onClick={onConfirm} data-testid="confirm-dialog-confirm">
        確認刪除
      </Button>
    </DialogActions>
  </Dialog>
);

export default ConfirmDialog;
