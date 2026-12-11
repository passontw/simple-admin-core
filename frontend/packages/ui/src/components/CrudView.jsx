import { useEffect, useState } from 'react';
import { Box, LinearProgress } from '@mui/material';

import SearchCard from './SearchCard';
import DataTable from './DataTable';
import TreeChildren from './TreeChildren';
import FormDialog from './FormDialog';
import ConfirmDialog from './ConfirmDialog';
import { ActionButton, StatusSwitch, Tag } from './cells';
import { EditIcon, RemoveIcon } from './icons';
import { buttonSx, designSx, inputSx, panelSx, primaryButtonSx } from '../layout/designSx';
import { formatDateTime } from '../utils/format';
import { buildTree } from '../utils/tree';

export const STATUS_NORMAL = 1;
export const STATUS_DISABLED = 2;

const NO_PARAMS = {};

const PAGE_SIZES = [20, 50];

/** 展開中的節點，上層收合時下層一併收合 */
const expandedNodes = (nodes, expanded, idKey) =>
    nodes
        .filter((node) => node.children.length && expanded.has(node[idKey]))
        .flatMap((node) => [node, ...expandedNodes(node.children, expanded, idKey)]);

const Pagination = ({ total, page, pageSize, onChange }) => {
    const hasPrevious = page > 0;
    const hasNext = (page + 1) * pageSize < total;

    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
                fontSize: 13,
                color: 'var(--ui-sub)'
            }}
        >
            <span>共 {total} 筆</span>
            <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Box
                    component="select"
                    aria-label="每頁筆數"
                    value={pageSize}
                    onChange={(event) => onChange({ page: 0, pageSize: Number(event.target.value) })}
                    sx={[inputSx, { width: 110 }]}
                >
                    {PAGE_SIZES.map((size) => (
                        <option key={size} value={size}>
                            {size} 筆/頁
                        </option>
                    ))}
                </Box>
                {/* 邊界時外觀不變（比照設計稿），僅標示停用 */}
                <Box
                    component="button"
                    type="button"
                    aria-label="上一頁"
                    aria-disabled={!hasPrevious}
                    onClick={() => hasPrevious && onChange({ page: page - 1, pageSize })}
                    sx={buttonSx}
                >
                    ‹
                </Box>
                <span>第 {page + 1} 頁</span>
                <Box
                    component="button"
                    type="button"
                    aria-label="下一頁"
                    aria-disabled={!hasNext}
                    onClick={() => hasNext && onChange({ page: page + 1, pageSize })}
                    sx={buttonSx}
                >
                    ›
                </Box>
            </Box>
        </Box>
    );
};

/**
 * 通用清單：搜尋、分頁、新增、編輯、刪除、批次刪除與列操作。資料與事件皆由 props 提供。
 *
 * rows / total / loading: 目前查詢結果
 * onQuery(query): 查詢條件或分頁改變
 * onReset(): 離開頁面
 * onCreate({ values, onSuccess, onError }) / onUpdate({ values, message, ... }) / onRemove({ ids, ... })
 * columns: { key, label, type?: 'datetime' | 'status' | 'boolean', render?(row) }
 * labelKey: 作為列名稱的欄位，預設為第一欄
 * actions: { label, icon, onClick?(row), linkTo?(row), linkComponent?, confirm?: { title, text(row), confirmText, danger, run(row, callbacks) } }
 * toForm(row) / fromForm(values) 轉換列資料與表單值
 * canBatchRemove: 是否提供批次刪除；removeText: 刪除確認訊息
 * params 為固定的查詢條件（新增時一併帶入），必須是穩定的參考
 * tree: 清單只列根節點並由前端分頁，下層資料展開於清單下方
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
    canBatchRemove = true,
    removeText = `刪除後無法復原。確定要刪除這筆${noun}嗎？`,
    tree = false,
    labelKey = columns[0].key,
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

    const roots = tree ? buildTree([...records].sort((a, b) => a.sort - b.sort), 'parentId', idKey) : [];
    const pageStart = paging.page * paging.pageSize;
    const rows = tree ? roots.slice(pageStart, pageStart + paging.pageSize) : records;

    const toggleExpanded = (id) => {
        const next = new Set(expanded);
        if (!next.delete(id)) next.add(id);
        setExpanded(next);
    };

    const closeDialog = () => setDialog(null);
    const goToPage = (next) => {
        setSelected([]);
        setPaging(next);
    };

    const remove = (ids, done) => {
        const emptiesPage = paging.page > 0 && ids.length >= rows.length;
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

    // 單筆與批次使用相同文字（比照設計稿）；未選取任何列時確認後直接關閉
    const confirmRemove = (ids) =>
        setDialog({
            type: 'confirm',
            title: `刪除${noun}`,
            text: removeText,
            confirmText: '刪除',
            danger: true,
            onConfirm: (done) => (ids.length ? remove(ids, done) : done())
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
            return { ...column, render: (row) => <Tag positive={row[column.key]}>{row[column.key] ? '是' : '否'}</Tag> };
        }
        if (column.type === 'status') {
            return {
                ...column,
                render: (row) => {
                    const enabled = row[column.key] === STATUS_NORMAL;
                    return (
                        <StatusSwitch
                            label={`${row[labelKey]}狀態`}
                            checked={enabled}
                            onChange={() =>
                                onUpdate({
                                    values: { [idKey]: row[idKey], [column.key]: enabled ? STATUS_DISABLED : STATUS_NORMAL },
                                    message: '狀態已更新'
                                })
                            }
                        />
                    );
                }
            };
        }
        return column;
    };

    const rowActions = (row) => (
        <Box sx={{ display: 'flex', gap: '2px' }}>
            {canEdit && <ActionButton label="編輯" icon={EditIcon} onClick={() => setDialog({ type: 'form', row })} />}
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
                icon={RemoveIcon}
                tone="danger"
                onClick={() => confirmRemove([row[idKey]])}
            />
        </Box>
    );

    const content = (
        <Box sx={[designSx, { display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }]}>
            {searchFields && (
                <SearchCard
                    fields={searchFields}
                    onSearch={(values) => {
                        setSearch(values);
                        goToPage({ ...paging, page: 0 });
                    }}
                />
            )}
            <Box component="section" sx={[panelSx, { position: 'relative', p: '16px', gap: '12px' }]}>
                {loading && <LinearProgress sx={{ position: 'absolute', top: 0, left: 12, right: 12 }} />}
                {(canBatchRemove || canCreate) && (
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        {canBatchRemove && (
                            <Box component="button" type="button" onClick={() => confirmRemove(selected)} sx={[buttonSx, { color: '#c62828' }]}>
                                批次刪除
                            </Box>
                        )}
                        {canCreate && (
                            <Box component="button" type="button" onClick={() => setDialog({ type: 'form', row: null })} sx={primaryButtonSx}>
                                新增{noun}
                            </Box>
                        )}
                    </Box>
                )}
                <DataTable
                    idKey={idKey}
                    columns={[...columns.map(renderColumn), { key: 'actions', label: '操作', render: rowActions }]}
                    rows={rows}
                    selected={selected}
                    onSelectedChange={setSelected}
                    tree={tree ? { expanded, onToggle: toggleExpanded } : undefined}
                />
                {!loading && rows.length === 0 && <Box sx={{ py: '64px', textAlign: 'center', fontSize: 14 }}>暫無資料</Box>}
                <Pagination total={tree ? roots.length : total} page={paging.page} pageSize={paging.pageSize} onChange={goToPage} />
            </Box>
            {expandedNodes(roots, expanded, idKey).map((node) => (
                <TreeChildren
                    key={node[idKey]}
                    title={`${node[labelKey]}的子${noun}`}
                    nodes={node.children}
                    labelKey={labelKey}
                    idKey={idKey}
                    expanded={expanded}
                    onToggle={toggleExpanded}
                    renderActions={rowActions}
                />
            ))}
        </Box>
    );

    return (
        <>
            {aside ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
                    {aside}
                    <Box sx={{ flex: '999 1 560px', minWidth: 0 }}>{content}</Box>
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
