
const resetForm = (state) => ({ ...state, current: null, saved: false, errorMessage: '' });

/** 建立資源（employee、role）共用的 reducer；prefix 為 action type 前綴，例如 EMPLOYEE */
const createCrudReducer = (prefix, defaultState) => (state = { ...defaultState }, { type, payload }) => {
  switch (type) {
    case `${prefix}_LIST`:
      return { ...state, errorMessage: '' };
    case `${prefix}_LIST_SUCCESS`:
      return { ...state, list: payload.data ?? [], total: payload.total ?? 0, errorMessage: '' };
    case `${prefix}_DETAIL`:
    case `${prefix}_FORM_RESET`:
      return resetForm(state);
    case `${prefix}_DETAIL_SUCCESS`:
      return { ...state, current: payload };
    case `${prefix}_SAVE`:
      return { ...state, saved: false, errorMessage: '' };
    case `${prefix}_SAVE_SUCCESS`:
      return { ...state, saved: true };
    case `${prefix}_LIST_ERROR`:
    case `${prefix}_DETAIL_ERROR`:
    case `${prefix}_SAVE_ERROR`:
    case `${prefix}_DELETE_ERROR`:
      return { ...state, errorMessage: payload.message };
    default:
      return state;
  }
};

export default createCrudReducer;
