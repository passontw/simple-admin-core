import { useCallback } from 'react';
import { STATUS_DISABLED, STATUS_NORMAL, useAsyncData, useNotify } from '@sa/ui';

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

const NONE = [];

/** 載入資源的全部資料，作為下拉選單或樹狀清單來源 */
export const useAllRows = (resource) => {
    const notify = useNotify();
    const load = useCallback(async () => (await resource.list()).data.data, [resource]);
    const { data, reload } = useAsyncData(load, NONE, notify.error);
    return [data, reload];
};
