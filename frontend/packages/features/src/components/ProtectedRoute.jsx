import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router';
import { selectIsAuthenticated } from '@sa/core';

export const ProtectedRoute = ({ children }) =>
    useSelector(selectIsAuthenticated) ? (children ?? <Outlet />) : <Navigate to="/login" replace />;

/** 僅供未登入者的頁面 */
export const GuestRoute = () => (useSelector(selectIsAuthenticated) ? <Navigate to="/dashboard" replace /> : <Outlet />);
