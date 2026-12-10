import {
    Box,
    Checkbox,
    IconButton,
    LinearProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from '@mui/material';
import { IconChevronDown, IconChevronRight } from '@tabler/icons-react';

/** tree: { expanded: Set, onToggle(id) }，列資料需帶 level 與 children */
const DataTable = ({ columns, rows, idKey = 'id', selected, onSelectedChange, loading, tree }) => {
    const ids = rows.map((row) => row[idKey]);
    const selectedOnPage = ids.filter((id) => selected?.includes(id)).length;
    const allSelected = ids.length > 0 && selectedOnPage === ids.length;

    const toggle = (id) => onSelectedChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

    return (
        <Box>
            <Box sx={{ height: 4 }}>{loading && <LinearProgress />}</Box>
            <TableContainer>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            {selected && (
                                <TableCell padding="checkbox">
                                    <Checkbox
                                        size="small"
                                        slotProps={{ input: { 'aria-label': '全選' } }}
                                        checked={allSelected}
                                        indeterminate={!allSelected && selectedOnPage > 0}
                                        onChange={() => onSelectedChange(allSelected ? [] : ids)}
                                    />
                                </TableCell>
                            )}
                            {columns.map((column) => (
                                <TableCell key={column.key}>{column.label}</TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.map((row) => (
                            <TableRow key={row[idKey]} hover selected={selected?.includes(row[idKey])}>
                                {selected && (
                                    <TableCell padding="checkbox">
                                        <Checkbox
                                            size="small"
                                            slotProps={{ input: { 'aria-label': '選取此列' } }}
                                            checked={selected.includes(row[idKey])}
                                            onChange={() => toggle(row[idKey])}
                                        />
                                    </TableCell>
                                )}
                                {columns.map((column, index) => {
                                    const content = column.render ? column.render(row) : (row[column.key] ?? '—');
                                    if (!tree || index > 0) {
                                        return <TableCell key={column.key}>{content === '' ? '—' : content}</TableCell>;
                                    }
                                    const open = tree.expanded.has(row[idKey]);
                                    return (
                                        <TableCell key={column.key} sx={{ pl: 2 + row.level * 3, whiteSpace: 'nowrap' }}>
                                            <IconButton
                                                size="small"
                                                aria-label={`${open ? '收合' : '展開'}子項目`}
                                                aria-expanded={open}
                                                onClick={() => tree.onToggle(row[idKey])}
                                                sx={{ mr: 0.5, visibility: row.children.length ? 'visible' : 'hidden' }}
                                            >
                                                {open ? <IconChevronDown size="1rem" /> : <IconChevronRight size="1rem" />}
                                            </IconButton>
                                            {content}
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            {!loading && rows.length === 0 && (
                <Typography align="center" variant="body2" sx={{ py: 8 }}>
                    暫無資料
                </Typography>
            )}
        </Box>
    );
};

export default DataTable;
