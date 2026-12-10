import { useApi } from '@sa/core';
import { CrudPage } from '@sa/ui';
import { statusField, usePermissionDialogs } from '@sa/features';

const COLUMNS = [
    { key: 'name', label: '名稱' },
    { key: 'description', label: '描述' },
    { key: 'remark', label: '備註' },
    { key: 'price', label: '價格' },
    { key: 'status', label: '狀態', type: 'status' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const SEARCH = [
    { name: 'name', label: '名稱' },
    { name: 'description', label: '描述' },
    { name: 'remark', label: '備註' }
];

const FIELDS = [
    { name: 'name', label: '名稱', required: true },
    { name: 'description', label: '描述', required: true },
    { name: 'price', label: '價格', type: 'number', required: true },
    { name: 'remark', label: '備註' },
    statusField
];

const PlanPage = () => {
    const api = useApi();
    const permissions = usePermissionDialogs(api.planAuthority);

    return (
        <>
            <CrudPage noun="套餐" resource={api.plan} columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} actions={permissions.actions} />
            {permissions.dialog}
        </>
    );
};

export default PlanPage;
