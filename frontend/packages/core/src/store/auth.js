import { call, put, takeLatest } from 'redux-saga/effects';

export const AUTH = {
    LOGIN_REQUEST: 'auth/loginRequest',
    LOGIN_TOKEN: 'auth/loginToken',
    LOGIN_SUCCESS: 'auth/loginSuccess',
    LOGIN_FAILURE: 'auth/loginFailure',
    LOGOUT_REQUEST: 'auth/logoutRequest',
    LOGOUT: 'auth/logout',
    USER_REFRESH: 'auth/userRefresh',
    USER_LOADED: 'auth/userLoaded',
    LOCK: 'auth/lock',
    UNLOCK: 'auth/unlock'
};

export const loginRequest = (mode, values) => ({ type: AUTH.LOGIN_REQUEST, payload: { mode, values } });
export const logoutRequest = () => ({ type: AUTH.LOGOUT_REQUEST });
export const refreshUser = () => ({ type: AUTH.USER_REFRESH });
export const lock = () => ({ type: AUTH.LOCK });
export const unlock = () => ({ type: AUTH.UNLOCK });

export const initialAuth = { session: null, locked: false, pending: false, error: null };

export const authReducer = (state = initialAuth, { type, payload }) => {
    switch (type) {
        case AUTH.LOGIN_REQUEST:
            return { ...initialAuth, pending: true };
        case AUTH.LOGIN_TOKEN:
            return { ...state, session: payload };
        case AUTH.LOGIN_SUCCESS:
            return { ...state, pending: false, session: { ...state.session, user: payload } };
        case AUTH.LOGIN_FAILURE:
            return { ...initialAuth, error: payload };
        case AUTH.USER_LOADED:
            return state.session ? { ...state, session: { ...state.session, user: payload } } : state;
        case AUTH.LOCK:
            return { ...state, locked: true };
        case AUTH.UNLOCK:
            return { ...state, locked: false };
        case AUTH.LOGOUT:
            return initialAuth;
        default:
            return state;
    }
};

/** 只接受屬於目前應用（platform / tenant）的登入狀態 */
export const selectIsAuthenticated = (state, scope) => Boolean(state.auth.session?.user && state.auth.session.scope === scope);

export function* loginSaga(api, scope, { payload: { mode, values } }) {
    try {
        const { data } = yield call(api.auth.login, mode, values);
        yield put({ type: AUTH.LOGIN_TOKEN, payload: { token: data.token, scope, company: values.companyName } });
        const info = yield call(api.auth.getUserInfo);
        yield put({ type: AUTH.LOGIN_SUCCESS, payload: info.data });
    } catch (error) {
        yield put({ type: AUTH.LOGIN_FAILURE, payload: error.message });
    }
}

function* logoutSaga(api) {
    try {
        yield call(api.auth.logout);
    } finally {
        yield put({ type: AUTH.LOGOUT });
    }
}

function* refreshUserSaga(api) {
    const { data } = yield call(api.auth.getUserInfo);
    yield put({ type: AUTH.USER_LOADED, payload: data });
}

export function* authSaga(api, scope) {
    yield takeLatest(AUTH.LOGIN_REQUEST, loginSaga, api, scope);
    yield takeLatest(AUTH.LOGOUT_REQUEST, logoutSaga, api);
    yield takeLatest(AUTH.USER_REFRESH, refreshUserSaga, api);
}
