import { ForgotPasswordScreen, GuestRoute, LoginScreen } from '@sa/features';

import RegisterScreen from '../screens/RegisterScreen';

const AuthenticationRoutes = {
    element: <GuestRoute />,
    children: [
        { path: '/login', element: <LoginScreen allowRegister /> },
        { path: '/register', element: <RegisterScreen /> },
        { path: '/forgot-password', element: <ForgotPasswordScreen /> }
    ]
};

export default AuthenticationRoutes;
