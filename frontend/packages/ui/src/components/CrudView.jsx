import { useEffect, useState } from 'react';
import { Box, Button, Chip, FormControlLabel, IconButton, Stack, Switch, TablePagination, Tooltip } from '@mui/material';
import { IconPencil, IconTrash } from '@tabler/icons-react';

import MainCard from './MainCard';
import SearchCard from './SearchCard';
import DataTable from './DataTable';
import FormDialog from './FormDialog';
import ConfirmDialog from './ConfirmDialog';
import { formatDateTime } from '../utils/format';
import { buildTree, flattenTree } from '../utils/tree';

export const STATUS_NORMAL = 1;
export const STATUS_DISABLED = 2;

const NO_PARAMS = {};

export const ActionButton = ({ label, icon: Icon, color = 'primary', ...others }) => (
    <Tooltip title={label}>
        <IconButton size="small" color={color} aria-label={label} {...others}>
            <Icon size="1.2rem" />
        </IconButton>
    </Tooltip>
);

/**
 * 通用清單：搜尋、分頁、新增、編輯、刪除、批次刪除與列操作。資料與事件皆由 props 提供。
 *
 * rows / total / loading: 目前查詢結果
 * onQuery(query): 查詢條件或分頁改變
 * onReset(): 離開頁面
 * onCreate({ values, onSuccess, onError }) / onUpdate({ values, message, ... }) / onRemove({ ids, ... })
 * columns: { key, label, type?: 'datetime' | 'status' | 'boolean', render?(row) }
 * actions: { label, icon, onClick?(row), linkTo?(row), linkComponent?, confirm?: { title, text(row), confirmText, danger, run(row, callbacks) } }
 * toForm(row) / fromForm(values) 轉換列資料與表單值
 * params 為固定的查詢條件（新增時一併帶入），必須是穩定的參考
 */
const CrudView = ({
    noun,
    rows: records,
    total,
    loading,
    onQuery,
    onReset,
    onCreate,
    onUpdate,
    onRemove,
    idKey = 'id',
    columns,
    searchFields,
    fields,
    params = NO_PARAMS,
    actions = [],
    formHint,
    toForm = (row) => row,
    fromForm = (values) => values,
    canCreate = true,
    canEdit = true,
    tree = false,
    aside
}) => {
    const [search, setSearch] = useState(NO_PARAMS);
    const [paging, setPaging] = useState({ page: 0, pageSize: 20 });
    const [selected, setSelected] = useState([]);
    const [expanded, setExpanded] = useState(() => new Set());
    const [dialog, setDialog] = useState(null);
    const [previousParams, setPreviousParams] = useState(params);

    if (params !== previousParams) {
        setPreviousParams(params);
        setPaging({ ...paging, page: 0 });
        setSelected([]);
    }

    useEffect(() => () => onReset(), [onReset]);

    useEffect(() => {
        const pageParams = tree ? {} : { page: paging.page + 1, pageSize: paging.pageSize };
        onQuery({ ...search, ...params, ...pageParams });
    }, [onQuery, search, params, paging, tree]);

    const rows = tree ? flattenTree(buildTree([...records].sort((a, b) => a.sort - b.sort), 'parentId', idKey), expanded) : records;

    const closeDialog = () => setDialog(null);
    const goToPage = (next) => {
        setSelected([]);
        setPaging(next);
    };

    const remove = (ids, done) => {
        const emptiesPage = !tree && paging.page > 0 && ids.length >= records.length;
        onRemove({
            ids,
            onSuccess: () => {
                done();
                setSelected([]);
                if (emptiesPage) setPaging({ ...paging, page: paging.page - 1 });
            },
            onError: done
        });
    };

    const submit = (formValues, { onError }) => {
        const { row } = dialog;
        const values = fromForm(formValues);
        const callbacks = { onSuccess: closeDialog, onError };
        if (row) onUpdate({ values: { ...values, [idKey]: row[idKey] }, ...callbacks });
        else onCreate({ values: { ...params, ...values }, ...callbacks });
    };

    const confirmRemove = (ids, text) =>
        setDialog({
            type: 'confirm',
            title: `刪除${noun}`,
            text,
            confirmText: '刪除',
            danger: true,
            onConfirm: (done) => remove(ids, done)
        });

    const confirmAction = ({ title, text, confirmText, danger, run }, row) =>
        setDialog({
            type: 'confirm',
            title,
            text: text(row),
            confirmText,
            danger,
            onConfirm: (done) => run(row, { onSuccess: done, onError: done })
        });

    const renderColumn = (column) => {
        if (column.render) return column;
        if (column.type === 'datetime') return { ...column, render: (row) => formatDateTime(row[column.key]) };
        if (column.type === 'boolean') {
            return {
                ...column,
                render: (row) => (
                    <Chip size="small" variant="outlined" color={row[column.key] ? 'primary' : 'default'} label={row[column.key] ? '是' : '否'} />
                )
            };
        }
        if (column.type === 'status') {
            return {
                ...column,
                render: (row) => {
                    const enabled = row[column.key] === STATUS_NORMAL;
                    return (
                        <FormControlLabel
                            label={enabled ? '啟用' : '停用'}
                            control={
                                <Switch
                                    size="small"
                                    checked={enabled}
                                    onChange={() =>
                                        onUpdate({
                                            values: { [idKey]: row[idKey], [column.key]: enabled ? STATUS_DISABLED : STATUS_NORMAL },
                                            message: '狀態已更新'
                                        })
                                    }
                                />
                            }
                        />
                    );
                }
            };
        }
        return column;
    };

    const actionColumn = {
        key: 'actions',
        label: '操作',
        render: (row) => (
            <Stack direction="row" spacing={0.25}>
                {canEdit && <ActionButton label="編輯" icon={IconPencil} onClick={() => setDialog({ type: 'form', row })} />}
                {actions.map((action) => (
                    <ActionButton
                        key={action.label}
                        label={action.label}
                        icon={action.icon}
                        {...(action.linkTo
                            ? { component: action.linkComponent, to: action.linkTo(row) }
                            : { onClick: () => (action.confirm ? confirmAction(action.confirm, row) : action.onClick(row)) })}
                    />
                ))}
                <ActionButton
                    label="刪除"
                    icon={IconTrash}
                    color="error"
                    onClick={() => confirmRemove([row[idKey]], `刪除後無法復原。確定要刪除這筆${noun}嗎？`)}
                />
            </Stack>
        )
    };

    const content = (
        <Stack spacing={2} sx={{ minWidth: 0 }}>
            {searchFields && (
                <SearchCard
                    fields={searchFields}
                    onSearch={(values) => {
                        setSearch(values);
                        goToPage({ ...paging, page: 0 });
                    }}
                />
            )}
            <MainCard contentSX={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end', mb: 1.5 }}>
                    <Button
                        variant="outlined"
                        color="error"
                        disabled={selected.length === 0}
                        onClick={() => confirmRemove(selected, `刪除後無法復原。確定要刪除選取的 ${selected.length} 筆${noun}嗎？`)}
                    >
                        批次刪除
                    </Button>
                    {canCreate && (
                        <Button variant="contained" onClick={() => setDialog({ type: 'form', row: null })}>
                            新增{noun}
                        </Button>
                    )}
                </Stack>
                <DataTable
                    idKey={idKey}
                    columns={[...columns.map(renderColumn), actionColumn]}
                    rows={rows}
                    loading={loading}
                    selected={selected}
                    onSelectedChange={setSelected}
                    tree={
                        tree
                            ? {
                                  expanded,
                                  onToggle: (id) => {
                                      const next = new Set(expanded);
                                      if (!next.delete(id)) next.add(id);
                                      setExpanded(next);
                                  }
                              }
                            : undefined
                    }
                />
                {tree ? (
                    <Box sx={{ pt: 1.5 }}>共 {total} 筆</Box>
                ) : (
                    <TablePagination
                        component="div"
                        count={total}
                        page={paging.page}
                        rowsPerPage={paging.pageSize}
                        rowsPerPageOptions={[20, 50]}
                        onPageChange={(_event, page) => goToPage({ ...paging, page })}
                        onRowsPerPageChange={(event) => goToPage({ page: 0, pageSize: Number(event.target.value) })}
                        labelRowsPerPage="每頁筆數"
                        labelDisplayedRows={({ count, page }) => `共 ${count} 筆，第 ${page + 1} 頁`}
                        getItemAriaLabel={(type) => (type === 'previous' ? '上一頁' : '下一頁')}
                    />
                )}
            </MainCard>
        </Stack>
    );

    return (
        <>
            {aside ? (
                <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: '1fr', lg: '220px minmax(0, 1fr)' } }}>
                    {aside}
                    {content}
                </Box>
            ) : (
                content
            )}
            {dialog?.type === 'form' && (
                <FormDialog
                    title={`${dialog.row ? '編輯' : '新增'}${noun}`}
                    fields={typeof fields === 'function' ? fields(dialog.row) : fields}
                    row={dialog.row ? toForm(dialog.row) : undefined}
                    hint={formHint}
                    onSubmit={submit}
                    onClose={closeDialog}
                />
            )}
            {dialog?.type === 'confirm' && <ConfirmDialog {...dialog} onClose={closeDialog} />}
        </>
    );
};

export default CrudView;
