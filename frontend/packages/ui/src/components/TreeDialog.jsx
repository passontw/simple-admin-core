import { useState } from 'react';
import { Box, LinearProgress } from '@mui/material';

import DesignDialog, { DialogButton, DialogFooter } from './DesignDialog';

const leafKeys = (node) => (node.children?.length ? node.children.flatMap(leafKeys) : [node.key]);

/** 已選葉節點加上其祖先節點 */
const selectedKeys = (nodes, checked) =>
    nodes.flatMap((node) => {
        if (!node.children?.length) return checked.has(node.key) ? [node.key] : [];
        const children = selectedKeys(node.children, checked);
        return children.length ? [node.key, ...children] : [];
    });

const TreeNodes = ({ nodes, checked, parentChecked, onToggle, level = 0 }) =>
    nodes.map((node) => {
        const leaves = leafKeys(node);
        const isChecked = parentChecked === 'any' ? leaves.some((key) => checked.has(key)) : leaves.every((key) => checked.has(key));

        return (
            <Box key={node.key}>
                <Box
                    component="label"
                    sx={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: 32, pl: `${level * 24}px` }}
                >
                    <input type="checkbox" checked={isChecked} onChange={() => onToggle(leaves, !isChecked)} />
                    {node.label}
                </Box>
                {node.children?.length > 0 && (
                    <TreeNodes
                        nodes={node.children}
                        checked={checked}
                        parentChecked={parentChecked}
                        onToggle={onToggle}
                        level={level + 1}
                    />
                )}
            </Box>
        );
    });

/**
 * 樹狀勾選對話框。nodes: [{ key, label, children }]，value 為已儲存的鍵值（null 表示載入中）。
 * parentChecked: 上層節點在任一（'any'）或全部（'all'）下層勾選時顯示為勾選
 */
const TreeDialog = ({ title, nodes, value, parentChecked = 'all', onSubmit, onClose }) => {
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
        <DesignDialog title={title} width={480} onClose={onClose}>
            <Box sx={{ maxHeight: 460, overflow: 'auto', fontSize: 14 }}>
                {loading ? (
                    <LinearProgress />
                ) : (
                    <TreeNodes nodes={nodes} checked={checked} parentChecked={parentChecked} onToggle={toggle} />
                )}
            </Box>
            <DialogFooter>
                <DialogButton onClick={onClose}>取消</DialogButton>
                <DialogButton variant="primary" disabled={loading} onClick={() => onSubmit(selectedKeys(nodes, checked))}>
                    確認
                </DialogButton>
            </DialogFooter>
        </DesignDialog>
    );
};

export default TreeDialog;
