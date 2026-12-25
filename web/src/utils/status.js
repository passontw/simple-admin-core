const STATUS_NORMAL = 1;

/** 後端 status 未提供或為 1 代表啟用，其餘為停用 */
export const statusLabel = (status) => (status === undefined || status === null || status === STATUS_NORMAL ? '啟用' : '停用');
