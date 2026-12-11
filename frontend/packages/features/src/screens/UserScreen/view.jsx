import { Fragment, useEffect, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { buildTree, buttonSx, CrudView, dateInputToTimestamp, designSx, LogoutIcon } from '@sa/ui';

import { statusField, toOptions } from '../../utils/options';

const departmentPanelSx = {
    flex: '1 0 200px',
    maxWidth: 220,
    p: '16px',
    bgcolor: 'var(--ui-card)',
    border: '1px solid var(--ui-line)',
    borderRadius: '12px'
};

const COLUMNS = [
    { key: 'username', label: '用戶名' },
    { key: 'nickname', label: '暱稱' },
    { key: 'email', label: '信箱' },
    { key: 'status', label: '狀態', type: 'status' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

/** 單選控制項對應多值欄位 */
const toList = (value) => (value === '' ? [] : [value]);

const departmentButtonSx = (active, level) => [
    buttonSx,
    { width: '100%' },
    level > 0 && { pl: `${16 + level * 16}px` },
    active && { bgcolor: 'var(--ui-active)', color: 'var(--ui-accent)' }
];

const DepartmentButton = ({ active, level = 0, children, onClick }) => (
    <Box component="button" type="button" aria-pressed={active} onClick={onClick} sx={departmentButtonSx(active, level)}>
        {children}
    </Box>
);

const DepartmentItems = ({ nodes, selected, onSelect, level = 0 }) =>
    nodes.map((node) => (
        <Fragment key={node.id}>
            <DepartmentButton active={selected === node.id} level={level} onClick={() => onSelect(selected === node.id ? null : node.id)}>
                {node.name}
            </DepartmentButton>
            <DepartmentItems nodes={node.children} selected={selected} onSelect={onSelect} level={level + 1} />
        </Fragment>
    ));

/** 部門篩選。再次點選已選取的部門即取消篩選 */
const DepartmentFilter = ({ departments, selected, onSelect }) => (
    <Box component="section" sx={[designSx, departmentPanelSx]}>
        <Box component="h2" sx={{ m: '0 0 8px', fontSize: 15, fontWeight: 700 }}>
            所屬部門
        </Box>
        <DepartmentItems nodes={buildTree(departments)} selected={selected} onSelect={onSelect} />
    </Box>
);

const UserView = ({
    roles,
    departments,
    positions,
    loadRoles,
    loadDepartments,
    loadPositions,
    onForceLogout,
    requirePosition = true,
    formHint,
    ...crud
}) => {
    const [departmentId, setDepartmentId] = useState(null);
    const params = useMemo(() => (departmentId ? { departmentId } : {}), [departmentId]);

    useEffect(() => {
        loadRoles();
        loadDepartments();
        loadPositions();
    }, [loadRoles, loadDepartments, loadPositions]);

    const roleOptions = toOptions(roles);
    const searchFields = [
        { name: 'username', label: '用戶名' },
        { name: 'nickname', label: '暱稱' },
        { name: 'roleIds', label: '角色', type: 'select', options: roleOptions },
        { name: 'mobile', label: '手機號碼', type: 'tel' },
        { name: 'email', label: '信箱', type: 'email' },
        { name: 'description', label: '用戶描述' }
    ];
    const fields = [
        { name: 'avatar', label: '頭像', type: 'image', blankOnEdit: true },
        { name: 'username', label: '用戶名', required: true },
        { name: 'nickname', label: '暱稱', required: true },
        { name: 'description', label: '用戶描述', blankOnEdit: true },
        { name: 'homePath', label: '用戶首頁' },
        { name: 'mobile', label: '手機號碼', type: 'tel', blankOnEdit: true },
        { name: 'email', label: '信箱', type: 'email' },
        { name: 'password', label: '密碼', type: 'password' },
        { name: 'roleIds', label: '角色', type: 'select', required: true, options: roleOptions, blankOnEdit: true },
        { name: 'departmentId', label: '所屬部門', type: 'select', required: true, options: toOptions(departments), blankOnEdit: true },
        { name: 'positionId', label: '職位', type: 'select', required: requirePosition, options: toOptions(positions), blankOnEdit: true },
        { name: 'expiredAt', label: '過期時間', type: 'date', blankOnEdit: true },
        { ...statusField, required: true }
    ];

    return (
        <CrudView
            {...crud}
            noun="用戶"
            columns={COLUMNS}
            searchFields={searchFields}
            fields={fields}
            params={params}
            formHint={formHint}
            fromForm={(values, row) => ({
                ...values,
                roleIds: toList(values.roleIds),
                positionId: toList(values.positionId),
                expiredAt: dateInputToTimestamp(values.expiredAt, row?.expiredAt)
            })}
            actions={[
                {
                    label: '強制登出',
                    icon: LogoutIcon,
                    confirm: {
                        title: '強制登出',
                        text: () => '該用戶目前的令牌會失效，需要重新登入。',
                        confirmText: '強制登出',
                        danger: true,
                        run: (row, callbacks) => onForceLogout({ id: row.id, ...callbacks })
                    }
                }
            ]}
            aside={<DepartmentFilter departments={departments} selected={departmentId} onSelect={setDepartmentId} />}
        />
    );
};

export default UserView;
