import { Navigate } from 'react-router';

import AuthenticationRoutes from './AuthenticationRoutes';
import MainRoutes from './MainRoutes';

export const routes = [AuthenticationRoutes, MainRoutes, { path: '*', element: <Navigate to="/dashboard" replace /> }];
