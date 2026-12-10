import types, { CRUD_DOMAINS } from './constants/actionTypes';

/** 只接受屬於目前應用（platform / tenant）的登入狀態 */
export const selectIsAuthenticated = (state) => Boolean(state.auth.session?.user && state.auth.session.scope === state.app.scope);

export const selectIsFetching = (state, actionType) => state.fetching.pendingActionTypes.includes(actionType);

export const selectCrud = (key) => (state) => ({
    rows: state[key].rows,
    total: state[key].total,
    loading: !state[key].loaded || selectIsFetching(state, types[`${CRUD_DOMAINS[key]}_LIST`])
});
