import { useState } from 'react';
import { Box, LinearProgress } from '@mui/material';

import DesignDialog, { DialogButton, DialogFooter } from './DesignDialog';

const TreeNodes = ({ nodes, checked, onToggle, level = 0 }) =>
    nodes.map((node) => (
        <Box key={node.key}>
            <Box component="label" sx={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: 32, pl: `${level * 24}px` }}>
                <input type="checkbox" checked={checked.has(node.key)} onChange={() => onToggle(node.key)} />
                {node.label}
            </Box>
            {node.children?.length > 0 && <TreeNodes nodes={node.children} checked={checked} onToggle={onToggle} level={level + 1} />}
        </Box>
    ));

/**
 * 樹狀勾選對話框。nodes: [{ key, label, children }]，value 為已勾選的鍵值（null 表示載入中）。
 * 各節點獨立勾選，不連動上下層（比照設計稿）
 */
const TreeDialog = ({ title, nodes, value, onSubmit, onClose }) => {
    const [draft, setDraft] = useState(null);
    const loading = value === null;
    const checked = draft ?? new Set(value);

    const toggle = (key) => {
        const next = new Set(checked);
        if (!next.delete(key)) next.add(key);
        setDraft(next);
    };

    return (
        <DesignDialog title={title} width={480} onClose={onClose}>
            <Box sx={{ maxHeight: 460, overflow: 'auto', fontSize: 14 }}>
                {loading ? <LinearProgress /> : <TreeNodes nodes={nodes} checked={checked} onToggle={toggle} />}
            </Box>
            <DialogFooter>
                <DialogButton onClick={onClose}>取消</DialogButton>
                <DialogButton variant="primary" disabled={loading} onClick={() => onSubmit([...checked])}>
                    確認
                </DialogButton>
            </DialogFooter>
        </DesignDialog>
    );
};

export default TreeDialog;
