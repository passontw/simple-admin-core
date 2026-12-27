import types from 'constants/actionTypes';
import {
  roleListAction,
  roleOptionsAction,
  roleDetailAction,
  roleSaveAction,
  roleDeleteAction,
  roleFormResetAction,
} from '../roleActions';

describe('roleActions', () => {
  it('should create a ROLE_LIST action with the query as payload', () => {
    const query = { page: 1, pageSize: 10 };

    expect(roleListAction(query)).toEqual({ type: types.ROLE_LIST, payload: query });
  });

  it('should create a ROLE_OPTIONS action', () => {
    expect(roleOptionsAction()).toEqual({ type: types.ROLE_OPTIONS });
  });

  it('should create a ROLE_DETAIL action with the id as payload', () => {
    expect(roleDetailAction(1)).toEqual({ type: types.ROLE_DETAIL, payload: 1 });
  });

  it('should create a ROLE_SAVE action with the values as payload', () => {
    const values = { name: 'admin' };

    expect(roleSaveAction(values)).toEqual({ type: types.ROLE_SAVE, payload: values });
  });

  it('should create a ROLE_DELETE action with ids and query as payload', () => {
    const ids = [1];
    const query = { page: 1, pageSize: 10 };

    expect(roleDeleteAction({ ids, query })).toEqual({ type: types.ROLE_DELETE, payload: { ids, query } });
  });

  it('should create a ROLE_FORM_RESET action', () => {
    expect(roleFormResetAction()).toEqual({ type: types.ROLE_FORM_RESET });
  });
});
