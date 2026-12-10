import types, { CRUD_DOMAINS } from '../constants/actionTypes';
import initialState from './initialState';

export const createCrudReducer = (key) => {
    const domain = CRUD_DOMAINS[key];

    return (state = initialState.crud, { type, payload }) => {
        switch (type) {
            case types[`${domain}_LIST`]:
                return { ...state, query: payload };
            case types[`${domain}_LIST_SUCCESS`]:
                return { ...state, rows: payload.data, total: payload.total, loaded: true };
            case types[`${domain}_LIST_ERROR`]:
                return { ...state, loaded: true };
            case types[`${domain}_OPTIONS_SUCCESS`]:
                return { ...state, options: payload.data };
            case types[`${domain}_RESET`]:
                return initialState.crud;
            default:
                return state;
        }
    };
};
