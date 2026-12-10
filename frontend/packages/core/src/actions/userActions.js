import types from '../constants/actionTypes';
import { createCrudActions } from './createCrudActions';

export const userActions = createCrudActions('user');

/** payload: { id, onSuccess, onError } */
export const forceLogoutUser = (payload) => ({ type: types.USER_FORCE_LOGOUT, payload });
