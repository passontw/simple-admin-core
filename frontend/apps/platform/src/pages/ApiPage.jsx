import { useApi } from '@sa/core';
import { CrudPage } from '@sa/ui';
import { withAll, YES_NO_OPTIONS } from '@sa/features';

const COLUMNS = [
    { key: 'path', label: '路徑' },
    { key: 'group', label: '分組' },
    { key: 'serviceName', label: '所屬服務' },
    { key: 'description', label: '描述' },
    { key: 'method', label: '方法' },
    { key: 'isRequired', label: '必須', type: 'boolean' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((method) => ({ value: method, label: method }));

const SEARCH = [
    { name: 'path', label: '路徑' },
    { name: 'serviceName', label: '所屬服務' },
    { name: 'group', label: '分組' },
    { name: 'description', label: '描述' },
    { name: 'method', label: '方法', type: 'select', options: withAll(METHODS) }
];

const FIELDS = [
    { name: 'path', label: '路徑', required: true },
    { name: 'serviceName', label: '所屬服務', required: true },
    { name: 'group', label: '分組', required: true },
    { name: 'description', label: '描述', required: true },
    { name: 'method', label: '方法', type: 'select', options: METHODS, defaultValue: 'POST' },
    { name: 'isRequired', label: '必須', type: 'radio', options: YES_NO_OPTIONS, defaultValue: false }
];

const ApiPage = () => {
    const api = useApi();
    return <CrudPage noun="接口" resource={api.endpoint} columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} />;
};

export default ApiPage;
