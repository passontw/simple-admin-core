import { Box } from '@mui/material';

const headSx = { p: '12px', textAlign: 'left', fontWeight: 500, whiteSpace: 'nowrap' };
const cellSx = { p: '8px 12px' };
const checkCellSx = { p: '10px', textAlign: 'center' };

/** tree: { expanded: Set, onToggle(id), canExpand(row) }，有下層資料（row.children）的列加上 ▸，canExpand 為真才可點擊展開 */
const DataTable = ({ columns, rows, idKey = 'id', selected, onSelectedChange, tree }) => {
    const ids = rows.map((row) => row[idKey]);
    const selectedOnPage = ids.filter((id) => selected?.includes(id)).length;
    const allSelected = ids.length > 0 && selectedOnPage === ids.length;

    const toggle = (id) => onSelectedChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
    const markPartial = (node) => {
        if (node) node.indeterminate = !allSelected && selectedOnPage > 0;
    };

    const content = (column, row, index) => {
        const value = column.render ? column.render(row) : (row[column.key] ?? '—');
        const text = value === '' ? '—' : value;
        if (!tree || index > 0 || !row.children.length) return text;
        if (!tree.canExpand(row)) return <>▸ {text}</>;
        return (
            <Box
                component="button"
                type="button"
                aria-expanded={tree.expanded.has(row[idKey])}
                onClick={() => tree.onToggle(row[idKey])}
                sx={{ border: 0, bgcolor: 'transparent', font: 'inherit', color: 'var(--ui-text)', cursor: 'pointer', minHeight: 32 }}
            >
                ▸ {text}
            </Box>
        );
    };

    return (
        <Box sx={{ overflowX: 'auto' }}>
            <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <Box component="thead" sx={{ bgcolor: 'var(--ui-bg)' }}>
                    <tr>
                        {selected && (
                            <Box component="th" sx={{ width: 44, p: '10px' }}>
                                <input
                                    type="checkbox"
                                    aria-label="全選"
                                    ref={markPartial}
                                    checked={allSelected}
                                    onChange={() => onSelectedChange(allSelected ? [] : ids)}
                                />
                            </Box>
                        )}
                        {columns.map((column) => (
                            <Box component="th" key={column.key} sx={headSx}>
                                {column.label}
                            </Box>
                        ))}
                    </tr>
                </Box>
                <tbody>
                    {rows.map((row) => (
                        <Box component="tr" key={row[idKey]} sx={{ borderTop: '1px solid var(--ui-line)' }}>
                            {selected && (
                                <Box component="td" sx={checkCellSx}>
                                    <input
                                        type="checkbox"
                                        aria-label="選取此列"
                                        checked={selected.includes(row[idKey])}
                                        onChange={() => toggle(row[idKey])}
                                    />
                                </Box>
                            )}
                            {columns.map((column, index) => (
                                <Box component="td" key={column.key} sx={cellSx}>
                                    {content(column, row, index)}
                                </Box>
                            ))}
                        </Box>
                    ))}
                </tbody>
            </Box>
        </Box>
    );
};

export default DataTable;
