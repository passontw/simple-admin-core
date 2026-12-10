import { Link } from 'react-router';
import { IconListDetails } from '@tabler/icons-react';
import { useApi } from '@sa/core';
import { CrudPage } from '@sa/ui';
import { statusField, YES_NO_OPTIONS } from '@sa/features';

const COLUMNS = [
    { key: 'title', label: '顯示名稱' },
    { key: 'name', label: '名稱' },
    { key: 'isPublic', label: '是否公開存取', type: 'boolean' },
    { key: 'status', label: '狀態', type: 'status' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const SEARCH = [{ name: 'name', label: '名稱' }];

const FIELDS = [
    { name: 'title', label: '顯示名稱', required: true },
    { name: 'name', label: '名稱', required: true },
    { name: 'desc', label: '描述' },
    { name: 'isPublic', label: '是否公開存取', type: 'radio', options: YES_NO_OPTIONS, defaultValue: false },
    statusField
];

const ACTIONS = [{ label: '鍵值管理', icon: IconListDetails, linkComponent: Link, linkTo: (row) => `/dictionary/${row.id}` }];

const DictionaryPage = () => {
    const api = useApi();
    return <CrudPage noun="字典" resource={api.dictionary} columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} actions={ACTIONS} />;
};

export default DictionaryPage;
