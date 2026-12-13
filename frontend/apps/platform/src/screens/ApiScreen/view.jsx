import { CrudView } from '@sa/ui';
import { YES_NO_OPTIONS } from '@sa/features';

const COLUMNS = [
    { key: 'path', label: '路徑' },
    { key: 'group', label: '分組' },
    { key: 'serviceName', label: '所屬服務' },
    { key: 'description', label: '描述' },
    { key: 'method', label: '方法' },
    { key: 'isRequired', label: '必須', type: 'boolean' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const toMethodOptions = (methods) => methods.map((method) => ({ value: method, label: method }));

// 查詢列與表單的方法選項不同（比照設計稿）
const SEARCH_METHODS = toMethodOptions(['GET', 'POST']);
const METHODS = toMethodOptions(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);

const SEARCH = [
    { name: 'path', label: '路徑' },
    { name: 'serviceName', label: '所屬服務' },
    { name: 'group', label: '分組' },
    { name: 'description', label: '描述' },
    { name: 'method', label: '方法', type: 'select', options: SEARCH_METHODS }
];

const FIELDS = [
    { name: 'path', label: '路徑', required: true },
    { name: 'serviceName', label: '所屬服務', required: true },
    { name: 'group', label: '分組', required: true },
    { name: 'description', label: '描述', required: true },
    { name: 'method', label: '方法', type: 'select', options: METHODS, blankOnEdit: true },
    { name: 'isRequired', label: '必須', type: 'radio', options: YES_NO_OPTIONS, defaultValue: false }
];

/** 方法留空時不送出，後端採預設值 */
const fromForm = ({ method, ...values }) => ({ ...values, ...(method !== '' && { method }) });

const ApiView = (props) => <CrudView noun="接口" columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} fromForm={fromForm} {...props} />;

export default ApiView;
