import { useApi } from '@sa/core';
import { CrudPage } from '@sa/ui';

const COLUMNS = [
    { key: 'name', label: '名稱' },
    { key: 'clientId', label: '客戶端 ID' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const SEARCH = [{ name: 'name', label: '名稱' }];

const FIELDS = [
    { name: 'name', label: '名稱', required: true },
    { name: 'clientId', label: '客戶端 ID', required: true },
    { name: 'clientSecret', label: '客戶端密鑰', type: 'password', required: true },
    { name: 'redirectUrl', label: '重定向地址', type: 'url', required: true },
    { name: 'scopes', label: '權限範圍' },
    { name: 'authUrl', label: '授權地址', type: 'url', required: true },
    { name: 'tokenUrl', label: '取得 Token 的地址', type: 'url', required: true },
    { name: 'infoUrl', label: '取得個人資訊地址', type: 'url', required: true },
    { name: 'authStyle', label: '鑑權方式', type: 'number', required: true }
];

const OauthProviderPage = () => {
    const api = useApi();
    return <CrudPage noun="第三方" resource={api.oauthProvider} columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} />;
};

export default OauthProviderPage;
