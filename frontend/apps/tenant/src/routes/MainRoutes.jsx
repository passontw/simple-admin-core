import { DepartmentScreen, PositionScreen, ProfileScreen, ProtectedRoute, RoleScreen, UserScreen } from '@sa/features';

import FeatureRoute from '../components/FeatureRoute';
import TenantLayout from '../layout/TenantLayout';
import { DASHBOARD, FEATURES, NO_ACCESS_TITLE, PLATFORM_ONLY_PATHS } from '../menu-items';
import DashboardScreen from '../screens/DashboardScreen';
import NoAccessScreen from '../screens/NoAccessScreen';

const ELEMENTS = {
    user: <UserScreen requirePosition={false} formHint="套餐未開通職位管理時，職位可留空。" />,
    role: <RoleScreen />,
    department: <DepartmentScreen />,
    position: <PositionScreen />
};

const route = (path, title, element, feature) => ({ path, element, handle: { title, feature } });

const MainRoutes = {
    element: (
        <ProtectedRoute>
            <TenantLayout />
        </ProtectedRoute>
    ),
    children: [
        route(DASHBOARD.path, DASHBOARD.title, <DashboardScreen />),
        ...FEATURES.map((feature) =>
            route(feature.path, feature.title, <FeatureRoute feature={feature.key}>{ELEMENTS[feature.key]}</FeatureRoute>, feature.key)
        ),
        ...PLATFORM_ONLY_PATHS.map((path) => route(path, NO_ACCESS_TITLE, <NoAccessScreen />)),
        route('/profile', '用戶個人資訊', <ProfileScreen />)
    ]
};

export default MainRoutes;
