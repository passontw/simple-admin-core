import { fail, respond } from './response';

const isEmpty = (value) => value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);

const matches = (actual, expected) => {
    if (Array.isArray(actual)) return [expected].flat().some((item) => actual.includes(item));
    if (typeof expected === 'string') return String(actual ?? '').toLowerCase().includes(expected.toLowerCase());
    return actual === expected;
};

const nextNumber = (rows, idKey) => rows.reduce((max, row) => Math.max(max, row[idKey]), 0) + 1;

/**
 * 記憶體中的 CRUD 資源。
 *
 * filters: 自訂搜尋條件 { 參數名: (row, value) => boolean }
 * unique: 不可重複的欄位組合，例如 [['dictionaryId', 'key']]
 * hidden: 清單與單筆回應不輸出的欄位
 * validateRemove(ids, rows): 回傳錯誤訊息即拒絕刪除
 */
export const createResource = (
    rows,
    { idKey = 'id', createId = () => nextNumber(rows, idKey), filters = {}, unique = [], hidden = [], validateRemove } = {}
) => {
    const present = (row) => Object.fromEntries(Object.entries(row).filter(([key]) => !hidden.includes(key)));

    const isDuplicate = (candidate) =>
        unique.some((keys) => rows.some((row) => row[idKey] !== candidate[idKey] && keys.every((key) => row[key] === candidate[key])));

    // 隱藏欄位（例如密碼）送空值代表不變更
    const clean = (values) => Object.fromEntries(Object.entries(values).filter(([key, value]) => !(hidden.includes(key) && isEmpty(value))));

    return {
        list: ({ page, pageSize, ...search } = {}) => {
            const found = rows.filter((row) =>
                Object.entries(search).every(
                    ([key, value]) => isEmpty(value) || (filters[key] ? filters[key](row, value) : matches(row[key], value))
                )
            );
            const data = page ? found.slice((page - 1) * pageSize, page * pageSize) : found;
            return respond({ total: found.length, data: data.map(present) });
        },

        getById: (id) => {
            const row = rows.find((item) => item[idKey] === id);
            return row ? respond(present(row)) : fail('找不到資料');
        },

        create: (values) => {
            const now = Date.now();
            const row = { ...clean(values), [idKey]: createId(), createdAt: now, updatedAt: now };
            if (isDuplicate(row)) return fail('資料重複，請確認名稱或代碼');
            rows.unshift(row);
            return respond(undefined, '新增成功');
        },

        update: (values) => {
            const row = rows.find((item) => item[idKey] === values[idKey]);
            if (!row) return fail('找不到資料');
            const next = { ...row, ...clean(values), updatedAt: Date.now() };
            if (isDuplicate(next)) return fail('資料重複，請確認名稱或代碼');
            Object.assign(row, next);
            return respond(undefined, '更新成功');
        },

        remove: (ids) => {
            const message = validateRemove?.(ids, rows);
            if (message) return fail(message);
            for (let index = rows.length - 1; index >= 0; index -= 1) {
                if (ids.includes(rows[index][idKey])) rows.splice(index, 1);
            }
            return respond(undefined, '刪除成功');
        }
    };
};
