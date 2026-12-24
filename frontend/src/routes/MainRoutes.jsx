import { lazy } from 'react';

import MainLayout from 'layout/MainLayout';
import Loadable from 'ui-component/Loadable';
import ProtectedRoute from 'components/ProtectedRoute';

const DashboardDefault = Loadable(lazy(() => import('screens/DashboardScreen/view')));
const EmployeeListScreen = Loadable(lazy(() => import('screens/EmployeeListScreen/view')));
const EmployeeFormScreen = Loadable(lazy(() => import('screens/EmployeeFormScreen/view')));
const RoleListScreen = Loadable(lazy(() => import('screens/RoleListScreen/view')));
const RoleFormScreen = Loadable(lazy(() => import('screens/RoleFormScreen/view')));

const MainRoutes = {
  path: '/',
  element: (
    <ProtectedRoute>
      <MainLayout />
    </ProtectedRoute>
  ),
  children: [
    {
      path: '/',
      element: <DashboardDefault />,
    },
    {
      path: 'dashboard',
      children: [
        {
          path: 'default',
          element: <DashboardDefault />,
        },
      ],
    },
    {
      path: 'management',
      children: [
        {
          path: 'employees',
          element: <EmployeeListScreen />,
        },
        {
          path: 'employees/new',
          element: <EmployeeFormScreen />,
        },
        {
          path: 'employees/:id/edit',
          element: <EmployeeFormScreen />,
        },
        {
          path: 'roles',
          element: <RoleListScreen />,
        },
        {
          path: 'roles/new',
          element: <RoleFormScreen />,
        },
        {
          path: 'roles/:id/edit',
          element: <RoleFormScreen />,
        },
      ],
    },
  ],
};

export default MainRoutes;
