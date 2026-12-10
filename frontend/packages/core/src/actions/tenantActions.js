import types from '../constants/actionTypes';
import { createCrudActions } from './createCrudActions';

export const tenantActions = createCrudActions('tenant');

/** payload: { id, onSuccess, onError } */
export const reauthorizeTenantAdmin = (payload) => ({ type: types.TENANT_REAUTHORIZE, payload });
