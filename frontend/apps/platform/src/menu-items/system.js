import { PAGES } from './pages';

const { role, user, department, oauth, tenant, plan } = PAGES;

export default {
    title: '系統管理',
    children: [role, user, department, oauth, tenant, plan]
};
