import types from '../constants/actionTypes';

/** payload: { owner: 'role' | 'plan', kind: 'menu' | 'api', id, onError } */
export const loadAuthority = (payload) => ({ type: types.AUTHORITY_GET, payload });
/** payload: { owner, kind, id, values, onSuccess } */
export const saveAuthority = (payload) => ({ type: types.AUTHORITY_SAVE, payload });
export const resetAuthority = () => ({ type: types.AUTHORITY_RESET });
