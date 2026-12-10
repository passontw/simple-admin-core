import { useApi } from '@sa/core';
import { CrudPage } from '@sa/ui';

import { statusField } from './options';
import { usePermissionDialogs } from './usePermissionDialogs';

const COLUMNS = [
    { key: 'name', label: '名稱' },
    { key: 'code', label: '角色代碼' },
    { key: 'status', label: '狀態', type: 'status' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const SEARCH = [{ name: 'name', label: '名稱' }];

const DATA_SCOPES = [
    { value: 'all', label: '全部資料' },
    { value: 'custom', label: '自訂部門' },
    { value: 'departmentAndBelow', label: '本部門及以下' },
    { value: 'department', label: '本部門' },
    { value: 'self', label: '僅本人' }
];

const FIELDS = [
    { name: 'name', label: '名稱', required: true },
    { name: 'code', label: '角色代碼', required: true },
    { name: 'remark', label: '備註' },
    { name: 'sort', label: '排序', type: 'number', required: true },
    // 後端 RoleInfo 尚無此欄位
    { name: 'dataScope', label: '資料權限', type: 'select', options: DATA_SCOPES },
    statusField
];

const RolePage = () => {
    const api = useApi();
    const permissions = usePermissionDialogs(api.roleAuthority);

    return (
        <>
            <CrudPage noun="角色" resource={api.role} columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} actions={permissions.actions} />
            {permissions.dialog}
        </>
    );
};

export default RolePage;
