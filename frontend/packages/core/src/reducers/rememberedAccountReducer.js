import types from '../constants/actionTypes';
import initialState from './initialState';

export default function rememberedAccountReducer(account = initialState.rememberedAccount, { type, payload }) {
    switch (type) {
        case types.ACCOUNT_REMEMBER:
            return payload;
        case types.CACHE_CLEAR:
            return initialState.rememberedAccount;
        default:
            return account;
    }
}
