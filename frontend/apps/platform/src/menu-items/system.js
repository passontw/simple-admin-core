import { PAGES } from './pages';

const { menu, role, user, department, api, dictionary, oauth, token, position, tenant, plan } = PAGES;

export default {
    title: '系統管理',
    children: [menu, role, user, department, api, dictionary, oauth, token, position, tenant, plan]
};
