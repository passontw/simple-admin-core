import types from '../constants/actionTypes';

export const changeCustomization = (changes) => ({ type: types.CUSTOMIZATION_SET, payload: changes });
export const copyCustomization = () => ({ type: types.CUSTOMIZATION_COPY });
export const clearCache = () => ({ type: types.CACHE_CLEAR });
