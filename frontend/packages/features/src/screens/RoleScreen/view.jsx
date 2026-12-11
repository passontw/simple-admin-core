import { CrudView } from '@sa/ui';

import { usePermissionActions } from '../../components/PermissionDialog/usePermissionActions';
import { statusField } from '../../utils/options';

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
    { name: 'remark', label: '備註', blankOnEdit: true },
    { name: 'sort', label: '排序', type: 'number', required: true, blankOnEdit: true },
    // 後端 RoleInfo 尚無此欄位
    { name: 'dataScope', label: '資料權限', type: 'select', options: DATA_SCOPES, blankOnEdit: true },
    statusField
];

const RoleView = (props) => {
    const permissions = usePermissionActions('role');

    return (
        <>
            <CrudView noun="角色" columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} actions={permissions.actions} {...props} />
            {permissions.dialog}
        </>
    );
};

export default RoleView;
