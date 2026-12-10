import { Navigate } from 'react-router';
import {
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

import { DASHBOARD, FEATURES, PLATFORM_ONLY_PATHS } from './nav';
import FeatureRoute from './FeatureRoute';
import TenantShell from './TenantShell';
import DashboardPage from './pages/DashboardPage';
import NoAccessPage from './pages/NoAccessPage';
import RegisterPage from './pages/RegisterPage';

const ELEMENTS = {
    user: <UserPage requirePosition={false} formHint="套餐未開通職位管理時，職位可留空。" />,
    role: <RolePage />,
    department: <DepartmentPage />,
    position: <PositionPage />
};

const route = (path, title, element) => ({ path, element, handle: { title } });

export const routes = [
    {
        element: <GuestOnly />,
        children: [
            { path: '/login', element: <LoginPage allowRegister /> },
            { path: '/register', element: <RegisterPage /> },
            { path: '/forgot-password', element: <ForgotPasswordPage /> }
        ]
    },
    {
        element: (
            <RequireAuth>
                <TenantShell />
            </RequireAuth>
        ),
        children: [
            route(DASHBOARD.path, DASHBOARD.title, <DashboardPage />),
            ...FEATURES.map((feature) =>
                route(feature.path, feature.title, <FeatureRoute feature={feature.key}>{ELEMENTS[feature.key]}</FeatureRoute>)
            ),
            ...PLATFORM_ONLY_PATHS.map((path) => route(path, '未開通的功能', <NoAccessPage />)),
            route('/profile', '用戶個人資訊', <ProfilePage />)
        ]
    },
    { path: '*', element: <Navigate to="/dashboard" replace /> }
];
