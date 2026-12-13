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

// 對應後端 data_scope：0=全部 1=本部門 2=自定義
const DATA_SCOPES = [
    { value: 0, label: '全部資料' },
    { value: 1, label: '本部門' },
    { value: 2, label: '自訂部門' }
];

const FIELDS = [
    { name: 'name', label: '名稱', required: true },
    { name: 'code', label: '角色代碼', required: true },
    { name: 'remark', label: '備註', blankOnEdit: true },
    { name: 'sort', label: '排序', type: 'number', required: true, blankOnEdit: true },
    { name: 'dataScope', label: '資料權限', type: 'select', options: DATA_SCOPES, blankOnEdit: true },
    statusField
];

/** select 值為字串，後端 dataScope 為數字；留空代表不異動 */
const fromForm = ({ dataScope, ...values }) => ({
    ...values,
    ...(dataScope !== '' && { dataScope: Number(dataScope) })
});

const RoleView = (props) => {
    const permissions = usePermissionActions('role');

    return (
        <>
            <CrudView noun="角色" columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} fromForm={fromForm} actions={permissions.actions} {...props} />
            {permissions.dialog}
        </>
    );
};

export default RoleView;
