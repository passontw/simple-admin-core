import types from '../constants/actionTypes';
import initialState from './initialState';

export default function authReducer(auth = initialState.auth, { type, payload }) {
    switch (type) {
        case types.SIGN_IN:
            return { ...initialState.auth, pending: true };
        case types.SIGN_IN_TOKEN:
            return { ...auth, session: payload };
        case types.SIGN_IN_SUCCESS:
            return { ...auth, pending: false, session: { ...auth.session, user: payload } };
        case types.SIGN_IN_ERROR:
            return { ...initialState.auth, error: payload.message };
        case types.USER_INFO_GET_SUCCESS:
            return auth.session ? { ...auth, session: { ...auth.session, user: payload } } : auth;
        case types.LOCK:
            return { ...auth, locked: true, unlockError: null };
        case types.UNLOCK_SUCCESS:
            return { ...auth, locked: false, unlockError: null };
        case types.UNLOCK_ERROR:
            return { ...auth, unlockError: payload.message };
        case types.SIGN_OUT:
            return initialState.auth;
        default:
            return auth;
    }
}
