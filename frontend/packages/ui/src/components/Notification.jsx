import { Alert, Snackbar } from '@mui/material';

/** notification: { text, severity } | null */
const Notification = ({ notification, onClose }) => (
    <Snackbar
        open={Boolean(notification)}
        autoHideDuration={3000}
        onClose={onClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
        {notification ? (
            <Alert severity={notification.severity} variant="filled" onClose={onClose}>
                {notification.text}
            </Alert>
        ) : undefined}
    </Snackbar>
);

export default Notification;
