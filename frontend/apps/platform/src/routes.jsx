import { Navigate } from 'react-router';
import {
    AppShell,
    DepartmentPage,
    ForgotPasswordPage,
    GuestOnly,
    LoginPage,
    PositionPage,
    ProfilePage,
    RequireAuth,
    RolePage,
    UserPage
} from '@sa/features';

import { NAV_ITEMS, PAGES } from './nav';
import DashboardPage from './pages/DashboardPage';
import MenuPage from './pages/MenuPage';
import ApiPage from './pages/ApiPage';
import DictionaryPage from './pages/DictionaryPage';
import DictionaryDetailPage from './pages/DictionaryDetailPage';
import OauthProviderPage from './pages/OauthProviderPage';
import TokenPage from './pages/TokenPage';
import TenantPage from './pages/TenantPage';
import PlanPage from './pages/PlanPage';

const ELEMENTS = {
    dashboard: <DashboardPage />,
    menu: <MenuPage />,
    role: <RolePage />,
    user: <UserPage />,
    department: <DepartmentPage />,
    api: <ApiPage />,
    dictionary: <DictionaryPage />,
    oauth: <OauthProviderPage />,
    token: <TokenPage />,
    position: <PositionPage />,
    tenant: <TenantPage />,
    plan: <PlanPage />
};

const route = (path, title, element) => ({ path, element, handle: { title } });

export const routes = [
    {
        element: <GuestOnly />,
        children: [
            { path: '/login', element: <LoginPage /> },
            { path: '/forgot-password', element: <ForgotPasswordPage /> }
        ]
    },
    {
        element: (
            <RequireAuth>
                <AppShell navItems={NAV_ITEMS} />
            </RequireAuth>
        ),
        children: [
            ...Object.entries(PAGES).map(([key, page]) => route(page.path, page.title, ELEMENTS[key])),
            route('/dictionary/:dictionaryId', '鍵值管理', <DictionaryDetailPage />),
            route('/profile', '用戶個人資訊', <ProfilePage />)
        ]
    },
    { path: '*', element: <Navigate to="/dashboard" replace /> }
];
