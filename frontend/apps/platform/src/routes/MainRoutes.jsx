import { DepartmentScreen, MainLayout, ProfileScreen, ProtectedRoute, RoleScreen, UserScreen } from '@sa/features';

import { NAV_ITEMS, PAGES } from '../menu-items';
import DashboardScreen from '../screens/DashboardScreen';
import OauthProviderScreen from '../screens/OauthProviderScreen';
import PlanScreen from '../screens/PlanScreen';
import TenantScreen from '../screens/TenantScreen';

const ELEMENTS = {
    dashboard: <DashboardScreen />,
    role: <RoleScreen />,
    user: <UserScreen />,
    department: <DepartmentScreen />,
    oauth: <OauthProviderScreen />,
    tenant: <TenantScreen />,
    plan: <PlanScreen />
};

const route = (path, title, element) => ({ path, element, handle: { title } });

const MainRoutes = {
    element: (
        <ProtectedRoute>
            <MainLayout navItems={NAV_ITEMS} />
        </ProtectedRoute>
    ),
    children: [
        ...Object.entries(PAGES).map(([key, page]) => route(page.path, page.title, ELEMENTS[key])),
        route('/profile', '用戶個人資訊', <ProfileScreen />)
    ]
};

export default MainRoutes;
