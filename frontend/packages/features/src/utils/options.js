import { STATUS_DISABLED, STATUS_NORMAL } from '@sa/ui';

export const STATUS_OPTIONS = [
    { value: STATUS_NORMAL, label: '啟用' },
    { value: STATUS_DISABLED, label: '停用' }
];

export const YES_NO_OPTIONS = [
    { value: false, label: '否' },
    { value: true, label: '是' }
];

export const statusField = { name: 'status', label: '狀態', type: 'radio', options: STATUS_OPTIONS, defaultValue: STATUS_NORMAL };

/** 搜尋列下拉選單的「不限」選項 */
export const withAll = (options) => [{ value: '', label: '不限' }, ...options];

export const toOptions = (rows) => rows.map((row) => ({ value: row.id, label: row.name }));
