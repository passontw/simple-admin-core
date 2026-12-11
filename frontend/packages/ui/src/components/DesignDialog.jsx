import { useContext } from 'react';
import { Box } from '@mui/material';

import Overlay from '../layout/Overlay';
import LayoutRootContext from '../layout/LayoutRootContext';
import { buttonSx, dangerButtonSx, designSx, iconButtonSx, panelSx, primaryButtonSx } from '../layout/designSx';

/** 面板定位於版面頂端；頁面已往下捲動時需捲回面板 */
const revealPanel = (node) => {
    if (node && node.getBoundingClientRect().top < 0) node.scrollIntoView();
};

const BUTTON_VARIANTS = { default: buttonSx, primary: primaryButtonSx, danger: dangerButtonSx };

export const DialogButton = ({ variant = 'default', type = 'button', ...others }) => (
    <Box component="button" type={type} sx={BUTTON_VARIANTS[variant]} {...others} />
);

export const DialogFooter = ({ children }) => <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>{children}</Box>;

const DesignDialog = ({ title, width = 400, onClose, children }) => {
    const container = useContext(LayoutRootContext);

    return (
        <Overlay
            container={container}
            onClose={onClose}
            onClick={(event) => event.target === event.currentTarget && onClose()}
            sx={[
                designSx,
                {
                    position: 'absolute',
                    inset: 0,
                    bgcolor: 'rgba(18,25,38,.55)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    p: '48px 16px',
                    '&&': { boxSizing: 'border-box' },
                    outline: 'none'
                }
            ]}
        >
            <Box
                ref={revealPanel}
                role="dialog"
                aria-label={title}
                sx={[panelSx, { width: '100%', maxWidth: width, gap: '16px', p: '24px', '&&': { boxSizing: 'border-box' } }]}
            >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box component="h2" sx={{ m: 0, fontSize: 18 }}>
                        {title}
                    </Box>
                    <Box component="button" type="button" aria-label="關閉" onClick={onClose} sx={[iconButtonSx, { fontSize: 22 }]}>
                        ×
                    </Box>
                </Box>
                {children}
            </Box>
        </Overlay>
    );
};

export default DesignDialog;
