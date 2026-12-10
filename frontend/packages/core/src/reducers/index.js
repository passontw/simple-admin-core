import { combineReducers } from 'redux';

import types from '../constants/actionTypes';
import app from './appReducer';
import authReducer from './authReducer';
import authority from './authorityReducer';
import customization from './customizationReducer';
import dashboard from './dashboardReducer';
import department from './departmentReducer';
import dictionary from './dictionaryReducer';
import dictionaryDetail from './dictionaryDetailReducer';
import endpoint from './endpointReducer';
import fetching from './fetchingReducer';
import loginHints from './loginHintsReducer';
import menu from './menuReducer';
import notification from './notificationReducer';
import oauthProvider from './oauthProviderReducer';
import plan from './planReducer';
import position from './positionReducer';
import profile from './profileReducer';
import rememberedAccount from './rememberedAccountReducer';
import role from './roleReducer';
import tenant from './tenantReducer';
import token from './tokenReducer';
import user from './userReducer';

const createCombinedReducer = (auth) => combineReducers({
    app,
    auth,
    authority,
    customization,
    dashboard,
    department,
    dictionary,
    dictionaryDetail,
    endpoint,
    fetching,
    loginHints,
    menu,
    notification,
    oauthProvider,
    plan,
    position,
    profile,
    rememberedAccount,
    role,
    tenant,
    token,
    user
});

/** 登出時清除與帳號相關的資料；auth 由自身 reducer 重置，需保留其持久化標記 */
export const createRootReducer = (auth) => {
    const combined = createCombinedReducer(auth);

    return (state, action) => {
        if (action.type === types.SIGN_OUT && state) {
            const { app, auth, customization, loginHints, notification, rememberedAccount } = state;
            return combined({ app, auth, customization, loginHints, notification, rememberedAccount }, action);
        }
        return combined(state, action);
    };
};

export default createRootReducer(authReducer);
