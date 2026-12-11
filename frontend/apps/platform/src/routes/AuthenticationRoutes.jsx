import { ForgotPasswordScreen, GuestRoute, LoginScreen, RegisterScreen } from '@sa/features';

const AuthenticationRoutes = {
    element: <GuestRoute />,
    children: [
        { path: '/login', element: <LoginScreen /> },
        { path: '/register', element: <RegisterScreen /> },
        { path: '/forgot-password', element: <ForgotPasswordScreen /> }
    ]
};

export default AuthenticationRoutes;
