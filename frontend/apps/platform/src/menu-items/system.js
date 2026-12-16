import { PAGES } from './pages';

const { role, user } = PAGES;

export default {
    title: '系統管理',
    children: [role, user]
};
