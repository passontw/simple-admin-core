import { CrudView } from '@sa/ui';

const COLUMNS = [
    { key: 'name', label: '名稱' },
    { key: 'clientId', label: '客戶端 ID' },
    { key: 'createdAt', label: '建立時間', type: 'datetime' }
];

const SEARCH = [{ name: 'name', label: '名稱' }];

const FIELDS = [
    { name: 'name', label: '名稱', required: true },
    { name: 'clientId', label: '客戶端 ID', required: true },
    { name: 'clientSecret', label: '客戶端密鑰', type: 'password', required: true, blankOnEdit: true },
    { name: 'redirectUrl', label: '重定向地址', type: 'url', required: true, blankOnEdit: true },
    { name: 'scopes', label: '權限範圍', blankOnEdit: true },
    { name: 'authUrl', label: '授權地址', type: 'url', required: true, blankOnEdit: true },
    { name: 'tokenUrl', label: '取得 Token 的地址', type: 'url', required: true, blankOnEdit: true },
    { name: 'infoUrl', label: '取得個人資訊地址', type: 'url', required: true, blankOnEdit: true },
    { name: 'authStyle', label: '鑑權方式', type: 'number', required: true, blankOnEdit: true }
];

const OauthProviderView = (props) => <CrudView noun="第三方" columns={COLUMNS} searchFields={SEARCH} fields={FIELDS} {...props} />;

export default OauthProviderView;
