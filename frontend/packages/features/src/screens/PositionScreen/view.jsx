import { CrudView } from '@sa/ui';

import { statusField } from '../../utils/options';

const COLUMNS = [
    { key: 'name', label: '名稱' },
    { key: 'code', label: '職位代碼' },
    { key: 'remark', label: '備註' },
    { key: 'sort', label: '排序' },
    { key: 'status', label: '狀態', type: 'status' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const SEARCH = [
    { name: 'name', label: '名稱' },
    { name: 'code', label: '職位代碼' },
    { name: 'remark', label: '備註' }
];

const FIELDS = [
    { name: 'name', label: '名稱', required: true },
    { name: 'code', label: '職位代碼', required: true },
    { name: 'remark', label: '備註', required: true },
    { name: 'sort', label: '排序', type: 'number', required: true, blankOnEdit: true },
    statusField
];

const PositionView = (props) => <CrudView noun="職位" columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} {...props} />;

export default PositionView;
