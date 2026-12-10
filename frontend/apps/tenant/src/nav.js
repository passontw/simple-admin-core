import { IconBriefcase, IconDashboard, IconSettings, IconSitemap, IconUsers, IconUserShield } from '@tabler/icons-react';

export const DASHBOARD = { path: '/dashboard', title: '控制台', icon: IconDashboard };

/** 租戶可由套餐授權的功能；key 對應使用者資訊中的 features */
export const FEATURES = [
    { key: 'user', path: '/user', title: '用戶管理', icon: IconUsers },
    { key: 'role', path: '/role', title: '角色管理', icon: IconUserShield },
    { key: 'department', path: '/department', title: '部門管理', icon: IconSitemap },
    { key: 'position', path: '/position', title: '職位管理', icon: IconBriefcase }
];

/** 只有平台端提供的功能網址，在租戶端一律視為未授權 */
export const PLATFORM_ONLY_PATHS = ['/menu', '/api', '/dictionary', '/dictionary/:dictionaryId', '/oauth', '/token', '/tenant', '/plan'];

export const authorizedFeatures = (user) => FEATURES.filter((feature) => user.features?.includes(feature.key));

export const navItemsFor = (user) => {
    const features = authorizedFeatures(user);
    return features.length ? [DASHBOARD, { title: '系統管理', icon: IconSettings, children: features }] : [DASHBOARD];
};
