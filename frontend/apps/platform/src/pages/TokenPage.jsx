import { useApi } from '@sa/core';
import { CrudPage } from '@sa/ui';

const COLUMNS = [
    { key: 'username', label: '用戶名' },
    { key: 'token', label: 'Token' },
    { key: 'source', label: '來源' },
    { key: 'status', label: '狀態', type: 'status' },
    { key: 'expiredAt', label: '過期時間', type: 'datetime' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const SEARCH = [
    { name: 'username', label: '用戶名' },
    { name: 'nickname', label: '暱稱' },
    { name: 'email', label: '信箱' },
    { name: 'uuid', label: 'UUID' }
];

/** 令牌只能停用或刪除 */
const TokenPage = () => {
    const api = useApi();
    return <CrudPage noun="令牌" resource={api.token} columns={COLUMNS} searchFields={SEARCH} canCreate={false} canEdit={false} />;
};

export default TokenPage;
