import types from '../constants/actionTypes';
import initialState from './initialState';

/** value 為 null 表示載入中 */
export default function authorityReducer(authority = initialState.authority, { type, payload }) {
    switch (type) {
        case types.AUTHORITY_GET_SUCCESS:
            return payload;
        case types.AUTHORITY_GET:
        case types.AUTHORITY_RESET:
            return initialState.authority;
        default:
            return authority;
    }
}
