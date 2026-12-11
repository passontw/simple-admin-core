import { useEffect } from 'react';
import { CrudView } from '@sa/ui';

import { statusField, toOptions } from '../../utils/options';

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

const DepartmentView = ({ departments, loadDepartments, ...crud }) => {
    useEffect(() => {
        loadDepartments();
    }, [loadDepartments]);

    const fields = (row) => [
        { name: 'name', label: '名稱', required: true },
        {
            name: 'parentId',
            label: '上級部門',
            type: 'select',
            required: true,
            options: [{ value: 0, label: '一級部門' }, ...toOptions(departments.filter((item) => item.id !== row?.id))],
            blankOnEdit: true
        },
        { name: 'leader', label: '部門負責人', required: true },
        { name: 'phone', label: '電話號碼', type: 'tel', blankOnEdit: true },
        { name: 'email', label: '電子信箱', type: 'email', blankOnEdit: true },
        { name: 'sort', label: '排序', type: 'number', required: true, blankOnEdit: true },
        { name: 'remark', label: '備註', blankOnEdit: true },
        statusField
    ];

    return <CrudView noun="部門" columns={COLUMNS} searchFields={SEARCH} fields={fields} {...crud} />;
};

export default DepartmentView;
