import { useApi } from '@sa/core';
import { CrudPage } from '@sa/ui';

import { statusField, toOptions, useAllRows } from './options';

const COLUMNS = [
    { key: 'name', label: '名稱' },
    { key: 'leader', label: '部門負責人' },
    { key: 'status', label: '狀態', type: 'status' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const SEARCH = [
    { name: 'name', label: '名稱' },
    { name: 'leader', label: '部門負責人' }
];

const DepartmentPage = () => {
    const api = useApi();
    const [departments, reload] = useAllRows(api.department);

    const fields = (row) => [
        { name: 'name', label: '名稱', required: true },
        {
            name: 'parentId',
            label: '上級部門',
            type: 'select',
            required: true,
            options: [{ value: 0, label: '一級部門' }, ...toOptions(departments.filter((item) => item.id !== row?.id))]
        },
        { name: 'leader', label: '部門負責人', required: true },
        { name: 'phone', label: '電話號碼', type: 'tel' },
        { name: 'email', label: '電子信箱', type: 'email' },
        { name: 'sort', label: '排序', type: 'number', required: true },
        { name: 'remark', label: '備註' },
        statusField
    ];

    return <CrudPage noun="部門" resource={api.department} columns={COLUMNS} searchFields={SEARCH} fields={fields} onMutate={reload} />;
};

export default DepartmentPage;
