import { API_GROUPS } from '../constants/apiGroups';

/** 僅供本機開發使用的固定帳密與驗證碼，只在此定義 */
export const DEV_CREDENTIALS = {
    platform: { username: 'admin', password: 'Dev-pass123!', phoneNumber: '0900000000', email: 'admin@example.com' },
    tenant: { username: 'admin', password: 'Dev-pass123!' }
};

export const MOCK_CAPTCHA = '12345';

export const SYSTEM_VERSION = 'Simple Admin v1.0.0';

const time = (value) => new Date(value).getTime();
const CREATED = time('2024-10-21T14:09:59');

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

    add('儀表板', '/dashboard');
    const system = add('系統管理', '/system', { sort: 999, menuType: 0 });
    const child = (title, path, sort, parentId = system) => add(title, path, { parentId, sort });
    child('角色管理', '/role', 1);
    child('用戶管理', '/user', 2);
    const other = add('其他頁面', '/other', { sort: 1000, menuType: 0, hideMenu: true });
    add('用戶個人資訊', '/profile', { parentId: other, sort: 1 });
    return rows;
};

const apiRows = () => {
    const entries = API_GROUPS.flatMap(([group, noun]) => [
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
            features: ['user', 'role'],
            departmentId: null,
            positionId: [],
            expiredAt: null,
            status: 1,
            createdAt
        }
    ]
});

export const createSeed = () => {
    const userId = '00000000-0000-4000-8000-000000000001';
    const menus = menuRows();
    const apis = apiRows();
    const menuIds = menus.map((menu) => menu.id);
    const basicMenuIds = menus.filter((menu) => ['/dashboard', '/system', '/user'].includes(menu.path)).map((menu) => menu.id);
    const toAuthority = ({ path, method }) => ({ path, method });

    return {
        ...organization(userId, CREATED, DEV_CREDENTIALS.platform),
        menus,
        apis,
        dictionaries: [{ id: 1, title: '（範例）性別', name: 'sex', desc: '', isPublic: false, status: 1 }],
        dictionaryDetails: [{ id: 1, dictionaryId: 1, title: '（範例）男', key: 'male', value: '1', sort: 1, status: 1 }],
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
        roleMenus: { 1: menuIds, 2: basicMenuIds },
        roleApis: { 1: apis.map(toAuthority), 2: [] }
    };
};
