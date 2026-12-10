import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router';
import { selectIsAuthenticated, useScope } from '@sa/core';

const useIsAuthenticated = () => {
    const scope = useScope();
    return useSelector((state) => selectIsAuthenticated(state, scope));
};

export const RequireAuth = ({ children }) => (useIsAuthenticated() ? (children ?? <Outlet />) : <Navigate to="/login" replace />);

export const GuestOnly = () => (useIsAuthenticated() ? <Navigate to="/dashboard" replace /> : <Outlet />);
