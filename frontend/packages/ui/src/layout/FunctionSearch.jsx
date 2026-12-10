import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Dialog, DialogContent, DialogTitle, List, ListItemButton, ListItemText, TextField, Typography } from '@mui/material';

const FunctionSearch = ({ items, onClose }) => {
    const navigate = useNavigate();
    const [keyword, setKeyword] = useState('');
    const matches = items.filter((item) => item.title.toLowerCase().includes(keyword.trim().toLowerCase()));

    const open = (item) => {
        onClose();
        navigate(item.path);
    };

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="xs">
            <DialogTitle variant="h3">搜尋功能</DialogTitle>
            <DialogContent>
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (matches.length) open(matches[0]);
                    }}
                >
                    <TextField
                        autoFocus
                        fullWidth
                        size="small"
                        placeholder="輸入功能名稱"
                        value={keyword}
                        onChange={(event) => setKeyword(event.target.value)}
                        slotProps={{ htmlInput: { 'aria-label': '搜尋功能' } }}
                    />
                </form>
                <List dense>
                    {matches.map((item) => (
                        <ListItemButton key={item.path} onClick={() => open(item)} sx={{ borderRadius: 1 }}>
                            <ListItemText primary={item.title} />
                        </ListItemButton>
                    ))}
                </List>
                {matches.length === 0 && <Typography variant="body2">找不到符合的功能</Typography>}
            </DialogContent>
        </Dialog>
    );
};

export default FunctionSearch;
