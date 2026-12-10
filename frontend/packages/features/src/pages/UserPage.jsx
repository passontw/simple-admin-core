import { useMemo, useState } from 'react';
import { List, ListItemButton, ListItemText, Typography } from '@mui/material';
import { IconLogout } from '@tabler/icons-react';
import { useApi } from '@sa/core';
import { buildTree, CrudPage, dateInputToTimestamp, MainCard, timestampToDateInput } from '@sa/ui';

import { statusField, toOptions, useAllRows, withAll } from './options';

const COLUMNS = [
    { key: 'username', label: '用戶名' },
    { key: 'nickname', label: '暱稱' },
    { key: 'email', label: '信箱' },
    { key: 'status', label: '狀態', type: 'status' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const DepartmentItems = ({ nodes, selected, onSelect, level = 0 }) =>
    nodes.map((node) => (
        <div key={node.id}>
            <ListItemButton
                selected={selected === node.id}
                onClick={() => onSelect(selected === node.id ? null : node.id)}
                sx={{ borderRadius: 1, pl: 1 + level * 2 }}
            >
                <ListItemText primary={node.name} />
            </ListItemButton>
            <DepartmentItems nodes={node.children} selected={selected} onSelect={onSelect} level={level + 1} />
        </div>
    ));

const UserPage = ({ requirePosition = true, formHint }) => {
    const api = useApi();
    const [roles] = useAllRows(api.role);
    const [departments] = useAllRows(api.department);
    const [positions] = useAllRows(api.position);
    const [departmentId, setDepartmentId] = useState(null);
    const params = useMemo(() => (departmentId ? { departmentId } : {}), [departmentId]);

    const roleOptions = toOptions(roles);
    const searchFields = [
        { name: 'username', label: '用戶名' },
        { name: 'nickname', label: '暱稱' },
        { name: 'roleIds', label: '角色', type: 'select', options: withAll(roleOptions) },
        { name: 'mobile', label: '手機號碼', type: 'tel' },
        { name: 'email', label: '信箱' },
        { name: 'description', label: '用戶描述' }
    ];
    const fields = [
        { name: 'avatar', label: '頭像', type: 'image' },
        { name: 'username', label: '用戶名', required: true },
        { name: 'nickname', label: '暱稱', required: true },
        { name: 'description', label: '用戶描述' },
        { name: 'homePath', label: '用戶首頁' },
        { name: 'mobile', label: '手機號碼', type: 'tel' },
        { name: 'email', label: '信箱', type: 'email' },
        { name: 'password', label: '密碼', type: 'password' },
        { name: 'roleIds', label: '角色', type: 'select', multiple: true, required: true, options: roleOptions },
        { name: 'departmentId', label: '所屬部門', type: 'select', required: true, options: toOptions(departments) },
        { name: 'positionId', label: '職位', type: 'select', multiple: true, required: requirePosition, options: toOptions(positions) },
        { name: 'expiredAt', label: '過期時間', type: 'date' },
        { ...statusField, required: true }
    ];

    return (
        <CrudPage
            noun="用戶"
            resource={api.user}
            columns={COLUMNS}
            searchFields={searchFields}
            fields={fields}
            params={params}
            formHint={formHint}
            toForm={(row) => ({ ...row, password: '', expiredAt: timestampToDateInput(row.expiredAt) })}
            fromForm={(values) => ({ ...values, expiredAt: dateInputToTimestamp(values.expiredAt) })}
            actions={[
                {
                    label: '強制登出',
                    icon: IconLogout,
                    confirm: {
                        title: '強制登出',
                        text: () => '該用戶目前的令牌會失效，需要重新登入。',
                        confirmText: '強制登出',
                        danger: true,
                        run: (row) => api.user.forceLogout(row.id),
                        success: '已強制登出'
                    }
                }
            ]}
            aside={
                <MainCard contentSX={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography variant="h4" sx={{ mb: 1 }}>
                        所屬部門
                    </Typography>
                    <List dense disablePadding>
                        <ListItemButton selected={departmentId === null} onClick={() => setDepartmentId(null)} sx={{ borderRadius: 1 }}>
                            <ListItemText primary="全部" />
                        </ListItemButton>
                        <DepartmentItems nodes={buildTree(departments)} selected={departmentId} onSelect={setDepartmentId} />
                    </List>
                </MainCard>
            }
        />
    );
};

export default UserPage;
