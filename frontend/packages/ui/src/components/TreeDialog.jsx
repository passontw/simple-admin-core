import { useState } from 'react';
import { Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, LinearProgress } from '@mui/material';

const leafKeys = (node) => (node.children?.length ? node.children.flatMap(leafKeys) : [node.key]);

/** 已選葉節點加上其祖先節點 */
const selectedKeys = (nodes, checked) =>
    nodes.flatMap((node) => {
        if (!node.children?.length) return checked.has(node.key) ? [node.key] : [];
        const children = selectedKeys(node.children, checked);
        return children.length ? [node.key, ...children] : [];
    });

const TreeNodes = ({ nodes, checked, onToggle, level = 0 }) =>
    nodes.map((node) => {
        const leaves = leafKeys(node);
        const selected = leaves.filter((key) => checked.has(key)).length;
        const all = selected === leaves.length;

        return (
            <Box key={node.key}>
                <FormControlLabel
                    sx={{ display: 'flex', pl: level * 3 }}
                    label={node.label}
                    control={
                        <Checkbox
                            size="small"
                            checked={all}
                            indeterminate={!all && selected > 0}
                            onChange={() => onToggle(leaves, !all)}
                        />
                    }
                />
                {node.children?.length > 0 && <TreeNodes nodes={node.children} checked={checked} onToggle={onToggle} level={level + 1} />}
            </Box>
        );
    });

/**
 * 樹狀勾選對話框。nodes: [{ key, label, children }]，value 為已儲存的鍵值（null 表示載入中）
 */
const TreeDialog = ({ title, nodes, value, onSubmit, onClose }) => {
    const [draft, setDraft] = useState(null);
    const loading = value === null;
    const leaves = new Set(nodes.flatMap(leafKeys));
    const checked = draft ?? new Set((value ?? []).filter((key) => leaves.has(key)));

    const toggle = (keys, on) => {
        const next = new Set(checked);
        keys.forEach((key) => (on ? next.add(key) : next.delete(key)));
        setDraft(next);
    };

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="xs">
            <DialogTitle variant="h3">{title}</DialogTitle>
            <DialogContent dividers sx={{ maxHeight: 460 }}>
                {loading ? <LinearProgress /> : <TreeNodes nodes={nodes} checked={checked} onToggle={toggle} />}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>取消</Button>
                <Button variant="contained" disabled={loading} onClick={() => onSubmit(selectedKeys(nodes, checked))}>
                    確認
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default TreeDialog;
