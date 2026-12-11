import { CrudView } from '@sa/ui';
import { statusField, usePermissionActions } from '@sa/features';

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
    { name: 'description', label: '描述', required: true, blankOnEdit: true },
    { name: 'price', label: '價格', type: 'number', required: true },
    { name: 'remark', label: '備註', blankOnEdit: true },
    statusField
];

const PlanView = (props) => {
    const permissions = usePermissionActions('plan');

    return (
        <>
            <CrudView noun="套餐" columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} actions={permissions.actions} {...props} />
            {permissions.dialog}
        </>
    );
};

export default PlanView;
