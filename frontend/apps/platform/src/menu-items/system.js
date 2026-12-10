import { IconSettings } from '@tabler/icons-react';

import { PAGES } from './pages';

const { menu, role, user, department, api, dictionary, oauth, token, position, tenant, plan } = PAGES;

export default {
    title: '系統管理',
    icon: IconSettings,
    children: [menu, role, user, department, api, dictionary, oauth, token, position, tenant, plan]
};
