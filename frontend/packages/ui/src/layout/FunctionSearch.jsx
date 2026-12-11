import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Box } from '@mui/material';

import Overlay from './Overlay';
import focusOnMount from './focusOnMount';
import { buttonSx, currentRowSx, designSx, inputSx, panelSx, rowSx } from './designSx';

const FunctionSearch = ({ container, items, onClose }) => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [keyword, setKeyword] = useState('');
    const matches = items.filter((item) => item.title.toLowerCase().includes(keyword.trim().toLowerCase()));

    const submit = (event) => {
        event.preventDefault();
        if (!matches.length) return;
        onClose();
        navigate(matches[0].path);
    };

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
                    justifyContent: 'center',
                    alignItems: 'flex-start',
                    pt: '96px',
                    outline: 'none'
                }
            ]}
        >
            <Box role="dialog" aria-label="搜尋功能" sx={[panelSx, { width: 520, maxWidth: '92%', p: '16px', gap: '8px' }]}>
                <Box component="form" onSubmit={submit} sx={{ display: 'flex', gap: '8px', m: 0 }}>
                    <Box
                        component="input"
                        ref={focusOnMount}
                        aria-label="搜尋功能"
                        placeholder="輸入功能名稱"
                        value={keyword}
                        onChange={(event) => setKeyword(event.target.value)}
                        sx={[inputSx, { '&&': { boxSizing: 'border-box' } }]}
                    />
                    <Box component="button" type="button" onClick={onClose} sx={buttonSx}>
                        關閉
                    </Box>
                </Box>
                {matches.map((item) => {
                    const current = pathname === item.path;
                    return (
                        <Box
                            component={Link}
                            key={item.path}
                            to={item.path}
                            onClick={onClose}
                            aria-current={current ? 'page' : undefined}
                            sx={[rowSx, current && currentRowSx]}
                        >
                            {item.title}
                        </Box>
                    );
                })}
                {matches.length === 0 && <Box sx={rowSx}>找不到符合的功能</Box>}
            </Box>
        </Overlay>
    );
};

export default FunctionSearch;
