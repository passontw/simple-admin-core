/** 僅供本機開發使用的固定帳密與驗證碼，只在此定義 */
export const DEV_CREDENTIALS = {
    platform: { companyName: 'admin', username: 'admin', password: 'Dev-pass123!', phoneNumber: '0900000000', email: 'admin@example.com' },
    tenant: { companyName: '測試企業', username: 'admin', password: 'Dev-pass123!', phoneNumber: '0900000000', email: 'admin@example.com' }
};

export const MOCK_CAPTCHA = '12345';

/** 租戶管理員目前可使用的功能 */
export const TENANT_FEATURES = ['user'];

const time = (value) => new Date(value).getTime();
const CREATED = time('2024-10-21T14:09:59');
const TENANT_CREATED = time('2024-10-21T14:11:09');

const menuRows = () => {
    const rows = [];
    const add = (title, path, { parentId = 0, sort = 0, serviceName = 'Core', menuType = 1, hideMenu = false, icon = 'ant-design:menu-outlined' } = {}) => {
        const id = rows.length + 1;
        const name = path.split('/').pop().replace(/(^|[-_])(\w)/g, (_match, _sep, letter) => letter.toUpperCase());
        rows.push({
            id,
            parentId,
            title,
            name: name || 'Root',
            path,
            component: menuType === 0 ? 'LAYOUT' : `/sys${path}/index`,
            sort,
            serviceName,
            menuType,
            hideMenu,
            icon,
            disabled: false,
            createdAt: CREATED
        });
        return id;
    };

    add('控制台', '/dashboard');
    add('定時任務管理', '/task', { sort: 8, serviceName: 'Job', hideMenu: true });
    const system = add('系統管理', '/system', { sort: 999, menuType: 0 });
    const child = (title, path, sort, parentId = system) => add(title, path, { parentId, sort });
    child('菜單管理', '/menu', 1);
    child('角色管理', '/role', 2);
    child('用戶管理', '/user', 3);
    child('部門管理', '/department', 4);
    child('接口管理', '/api', 5);
    const dictionary = child('字典管理', '/dictionary', 6);
    child('鍵值管理', '/dictionary/detail', 1, dictionary);
    child('第三方登入管理', '/oauth', 7);
    child('令牌管理', '/token', 8);
    child('職位管理', '/position', 9);
    child('租戶管理', '/tenant', 10);
    child('租戶套餐管理', '/plan', 11);
    const other = add('其他頁面', '/other', { sort: 1000, menuType: 0, hideMenu: true });
    add('用戶個人資訊', '/profile', { parentId: other, sort: 1 });
    return rows;
};

const API_GROUPS = [
    ['plan', '租戶套餐'],
    ['tenant', '租戶'],
    ['department', '部門'],
    ['user', '用戶'],
    ['role', '角色'],
    ['position', '職位'],
    ['menu', '菜單'],
    ['api', '接口'],
    ['dictionary', '字典'],
    ['dictionary_detail', '鍵值'],
    ['oauth_provider', '第三方'],
    ['token', '令牌']
];

export const API_GROUP_LABELS = Object.fromEntries(API_GROUPS.map(([group, noun]) => [group, `${noun}管理`]));

const apiRows = () => {
    const entries = API_GROUPS.flatMap(([group, noun]) => [
        ...(group === 'tenant' ? [[group, '/tenant/reauthorize/admin', '重置租戶管理員權限']] : []),
        [group, `/${group}`, `依 ID 取得${noun}`],
        [group, `/${group}/list`, `取得${noun}列表`],
        [group, `/${group}/delete`, `刪除${noun}`],
        [group, `/${group}/update`, `更新${noun}`],
        [group, `/${group}/create`, `建立${noun}`]
    ]);
    return entries.map(([group, path, description], index) => ({
        id: index + 1,
        path,
        group,
        serviceName: 'Core',
        description,
        method: path === '/menu/list' ? 'GET' : 'POST',
        isRequired: false,
        createdAt: CREATED
    }));
};

const organization = (userId, createdAt, credentials) => ({
    departments: [{ id: 1, parentId: 0, name: '核心管理部門', leader: 'admin', phone: '', email: '', sort: 1, remark: '', status: 1, createdAt }],
    positions: [{ id: 1, name: 'CEO', code: '001', remark: 'CEO', sort: 1, status: 1, createdAt }],
    roles: [
        { id: 1, name: '管理員', code: '001', remark: '', sort: 1, dataScope: 'all', status: 1, createdAt },
        { id: 2, name: '員工', code: '002', remark: '', sort: 2, dataScope: 'self', status: 1, createdAt }
    ],
    users: [
        {
            id: userId,
            avatar: '',
            username: credentials.username,
            nickname: 'admin',
            description: '',
            homePath: '/dashboard',
            mobile: credentials.phoneNumber,
            email: credentials.email,
            password: credentials.password,
            roleIds: [1],
            departmentId: 1,
            positionId: [1],
            expiredAt: null,
            status: 1,
            createdAt
        }
    ]
});

const platformSeed = () => {
    const userId = '00000000-0000-4000-8000-000000000001';
    const menus = menuRows();
    const apis = apiRows();
    const menuIds = menus.map((menu) => menu.id);
    const basicMenuIds = menus.filter((menu) => ['/dashboard', '/system', '/user'].includes(menu.path)).map((menu) => menu.id);
    const toAuthority = ({ path, method }) => ({ path, method });
    const departmentApis = apis.filter((api) => api.group === 'department').map(toAuthority);
    const oauth = (id, name) => ({
        id,
        name,
        clientId: 'your client id',
        clientSecret: 'mock-client-secret',
        redirectUrl: 'http://localhost:5173/oauth/login/callback',
        scopes: 'email openid',
        authUrl: `https://${name}.example.com/authorize`,
        tokenUrl: `https://${name}.example.com/token`,
        infoUrl: `https://${name}.example.com/userinfo`,
        authStyle: 2,
        createdAt: CREATED
    });
    const tenant = (id, name, contactName, planId, expiredAt, createdAt) => ({
        id,
        name,
        contactName,
        contactMobile: `090000000${id}`,
        remark: '',
        email: `tenant${id}@example.com`,
        planId,
        expiredAt: time(expiredAt),
        status: 1,
        createdAt
    });

    return {
        ...organization(userId, CREATED, DEV_CREDENTIALS.platform),
        menus,
        apis,
        dictionaries: [{ id: 1, title: '（範例）性別', name: 'sex', desc: '', isPublic: false, status: 1 }],
        dictionaryDetails: [{ id: 1, dictionaryId: 1, title: '（範例）男', key: 'male', value: '1', sort: 1, status: 1 }],
        oauthProviders: [oauth(1, 'github'), oauth(2, 'google')],
        tokens: [
            {
                id: '00000000-0000-4000-8000-0000000000a1',
                uuid: userId,
                username: '（範例）admin',
                token: 'eyJhbGci…',
                source: 'core_user',
                status: 1
            }
        ],
        tenants: [
            tenant(2, '測試企業', '聯絡人 B', 1, '2029-10-01T00:00:00', TENANT_CREATED),
            tenant(1, 'admin', '聯絡人 A', 2, '2099-01-01T08:00:00', CREATED)
        ],
        plans: [
            { id: 1, name: '普通套餐', description: '', remark: '', price: 10, status: 1, createdAt: time('2024-10-21T14:10:44') },
            { id: 2, name: 'admin', description: '僅供超級管理員', remark: '超級管理員套餐', price: 0, status: 1, createdAt: CREATED }
        ],
        roleMenus: { 1: menuIds, 2: basicMenuIds },
        roleApis: { 1: apis.map(toAuthority), 2: departmentApis },
        planMenus: { 1: basicMenuIds, 2: menuIds },
        planApis: { 1: departmentApis, 2: apis.map(toAuthority) }
    };
};

const TENANT_MENU_PATHS = ['/dashboard', '/system', '/user', '/role', '/department', '/position'];
const TENANT_API_GROUPS = ['user', 'role', 'department', 'position'];

const tenantSeed = () => {
    const menus = menuRows().filter((menu) => TENANT_MENU_PATHS.includes(menu.path));
    const apis = apiRows().filter((api) => TENANT_API_GROUPS.includes(api.group));
    const menuIds = menus.map((menu) => menu.id);
    const authorities = apis.map(({ path, method }) => ({ path, method }));

    return {
        ...organization('00000000-0000-4000-8000-000000000002', TENANT_CREATED, DEV_CREDENTIALS.tenant),
        menus,
        apis,
        tokens: [],
        roleMenus: { 1: menuIds, 2: menuIds.slice(0, 1) },
        roleApis: { 1: authorities, 2: [] }
    };
};

export const createSeed = (scope) => (scope === 'platform' ? platformSeed() : tenantSeed());
