import dashboard from './dashboard';
import system from './system';
import { PAGES } from './pages';

export { PAGES };

export const NAV_ITEMS = [dashboard, system];

const { user, role, menu, api, dictionary, oauth, tenant, plan } = PAGES;

export const QUICK_LINKS = [user, role, menu, api, dictionary, oauth, tenant, plan];
