import {
    IconBook,
    IconBriefcase,
    IconBuilding,
    IconDashboard,
    IconKey,
    IconLink,
    IconList,
    IconLogin,
    IconPackage,
    IconSettings,
    IconSitemap,
    IconUsers,
    IconUserShield
} from '@tabler/icons-react';

const page = (path, title, icon) => ({ path, title, icon });

export const PAGES = {
    dashboard: page('/dashboard', '控制台', IconDashboard),
    menu: page('/menu', '菜單管理', IconList),
    role: page('/role', '角色管理', IconUserShield),
    user: page('/user', '用戶管理', IconUsers),
    department: page('/department', '部門管理', IconSitemap),
    api: page('/api', '接口管理', IconLink),
    dictionary: page('/dictionary', '字典管理', IconBook),
    oauth: page('/oauth', '第三方登入管理', IconLogin),
    token: page('/token', '令牌管理', IconKey),
    position: page('/position', '職位管理', IconBriefcase),
    tenant: page('/tenant', '租戶管理', IconBuilding),
    plan: page('/plan', '租戶套餐管理', IconPackage)
};

const { dashboard, menu, role, user, department, api, dictionary, oauth, token, position, tenant, plan } = PAGES;

export const NAV_ITEMS = [
    dashboard,
    {
        title: '系統管理',
        icon: IconSettings,
        children: [menu, role, user, department, api, dictionary, oauth, token, position, tenant, plan]
    }
];

export const QUICK_LINKS = [user, role, menu, api, dictionary, oauth, tenant, plan];
