import types from '../constants/actionTypes';

export const loadProfile = () => ({ type: types.PROFILE_GET });
export const resetProfile = () => ({ type: types.PROFILE_RESET });

/** payload: { values, onSuccess, onError } */
export const updateProfile = (payload) => ({ type: types.PROFILE_UPDATE, payload });
export const changePassword = (payload) => ({ type: types.PASSWORD_CHANGE, payload });

/** payload: { onSuccess, onError } */
export const copyAccessToken = (payload) => ({ type: types.ACCESS_TOKEN_COPY, payload });
