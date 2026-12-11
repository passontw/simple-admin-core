import { Box, Modal } from '@mui/material';

/** 疊在版面上的面板。掛在版面根節點內（隨頁面定位），由 Modal 處理焦點 */
const Overlay = ({ container, zIndex, sx, children, ...props }) => (
    <Modal
        open
        disableScrollLock
        container={container}
        sx={{ position: 'absolute', ...(zIndex && { zIndex }) }}
        slotProps={{ backdrop: { invisible: true, sx: { position: 'absolute' } } }}
    >
        <Box tabIndex={-1} sx={sx} {...props}>
            {children}
        </Box>
    </Modal>
);

export default Overlay;
