import { ForgotPasswordScreen, GuestRoute, LoginScreen } from '@sa/features';

const AuthenticationRoutes = {
    element: <GuestRoute />,
    children: [
        { path: '/login', element: <LoginScreen /> },
        { path: '/forgot-password', element: <ForgotPasswordScreen /> }
    ]
};

export default AuthenticationRoutes;
