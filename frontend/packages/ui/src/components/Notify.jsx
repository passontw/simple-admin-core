import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

const NotifyContext = createContext(null);

export const NotifyProvider = ({ children }) => {
    const [message, setMessage] = useState(null);
    const show = useCallback((text, severity) => setMessage({ text, severity }), []);
    const notify = useMemo(
        () => ({
            success: (text) => show(text, 'success'),
            info: (text) => show(text, 'info'),
            error: (error) => show(error?.message ?? String(error), 'error')
        }),
        [show]
    );

    return (
        <NotifyContext.Provider value={notify}>
            {children}
            <Snackbar
                open={Boolean(message)}
                autoHideDuration={3000}
                onClose={() => setMessage(null)}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                {message ? (
                    <Alert severity={message.severity} variant="filled" onClose={() => setMessage(null)}>
                        {message.text}
                    </Alert>
                ) : undefined}
            </Snackbar>
        </NotifyContext.Provider>
    );
};

// oxlint-disable-next-line react/only-export-components
export const useNotify = () => useContext(NotifyContext);
