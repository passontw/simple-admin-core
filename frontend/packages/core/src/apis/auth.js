import { getServer } from './index';

const call = (name) => (...args) => getServer().auth[name](...args);

export const authApi = {
    getLoginHints: call('getLoginHints'),
    getSmsCaptcha: call('getSmsCaptcha'),
    getEmailCaptcha: call('getEmailCaptcha'),
    login: call('login'),
    register: call('register'),
    resetPassword: call('resetPassword'),
    getUserInfo: call('getUserInfo'),
    logout: call('logout'),
    verifyPassword: call('verifyPassword'),
    changePassword: call('changePassword'),
    getProfile: call('getProfile'),
    updateProfile: call('updateProfile'),
    accessToken: call('accessToken')
};
