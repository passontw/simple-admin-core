import { IconBriefcase, IconSettings, IconSitemap, IconUsers, IconUserShield } from '@tabler/icons-react';

/** 租戶可由套餐授權的功能；key 對應使用者資訊中的 features */
export const FEATURES = [
    { key: 'user', path: '/user', title: '用戶管理', icon: IconUsers },
    { key: 'role', path: '/role', title: '角色管理', icon: IconUserShield },
    { key: 'department', path: '/department', title: '部門管理', icon: IconSitemap },
    { key: 'position', path: '/position', title: '職位管理', icon: IconBriefcase }
];

export const systemGroup = (children) => ({ title: '系統管理', icon: IconSettings, children });
