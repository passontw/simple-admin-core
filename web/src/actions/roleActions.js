import types from 'constants/actionTypes';

export const roleListAction = (query) => ({ type: types.ROLE_LIST, payload: query });

export const roleOptionsAction = () => ({ type: types.ROLE_OPTIONS });

export const roleDetailAction = (id) => ({ type: types.ROLE_DETAIL, payload: id });

export const roleSaveAction = (values) => ({ type: types.ROLE_SAVE, payload: values });

export const roleDeleteAction = ({ ids, query }) => ({ type: types.ROLE_DELETE, payload: { ids, query } });

export const roleFormResetAction = () => ({ type: types.ROLE_FORM_RESET });
