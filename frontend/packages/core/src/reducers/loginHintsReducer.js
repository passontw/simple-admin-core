import types from '../constants/actionTypes';
import initialState from './initialState';

export default function loginHintsReducer(hints = initialState.loginHints, { type, payload }) {
    return type === types.LOGIN_HINTS_GET_SUCCESS ? payload : hints;
}
