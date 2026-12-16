import { combineReducers } from 'redux';

import types from '../constants/actionTypes';
import app from './appReducer';
import authReducer from './authReducer';
import authority from './authorityReducer';
import customization from './customizationReducer';
import dashboard from './dashboardReducer';
import fetching from './fetchingReducer';
import notification from './notificationReducer';
import profile from './profileReducer';
import rememberedAccount from './rememberedAccountReducer';
import role from './roleReducer';
import user from './userReducer';

const createCombinedReducer = (auth) => combineReducers({
    app,
    auth,
    authority,
    customization,
    dashboard,
    fetching,
    notification,
    profile,
    rememberedAccount,
    role,
    user
});

/** 登出時清除與帳號相關的資料；auth 由自身 reducer 重置，需保留其持久化標記 */
export const createRootReducer = (auth) => {
    const combined = createCombinedReducer(auth);

    return (state, action) => {
        if (action.type === types.SIGN_OUT && state) {
            const { app, auth, customization, notification, rememberedAccount } = state;
            return combined({ app, auth, customization, notification, rememberedAccount }, action);
        }
        return combined(state, action);
    };
};

export default createRootReducer(authReducer);
