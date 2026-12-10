import { DepartmentScreen, MainLayout, PositionScreen, ProfileScreen, ProtectedRoute, RoleScreen, UserScreen } from '@sa/features';

import { NAV_ITEMS, PAGES } from '../menu-items';
import ApiScreen from '../screens/ApiScreen';
import DashboardScreen from '../screens/DashboardScreen';
import DictionaryDetailScreen from '../screens/DictionaryDetailScreen';
import DictionaryScreen from '../screens/DictionaryScreen';
import MenuScreen from '../screens/MenuScreen';
import OauthProviderScreen from '../screens/OauthProviderScreen';
import PlanScreen from '../screens/PlanScreen';
import TenantScreen from '../screens/TenantScreen';
import TokenScreen from '../screens/TokenScreen';

const ELEMENTS = {
    dashboard: <DashboardScreen />,
    menu: <MenuScreen />,
    role: <RoleScreen />,
    user: <UserScreen />,
    department: <DepartmentScreen />,
    api: <ApiScreen />,
    dictionary: <DictionaryScreen />,
    oauth: <OauthProviderScreen />,
    token: <TokenScreen />,
    position: <PositionScreen />,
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
        route('/dictionary/:dictionaryId', '鍵值管理', <DictionaryDetailScreen />),
        route('/profile', '用戶個人資訊', <ProfileScreen />)
    ]
};

export default MainRoutes;
