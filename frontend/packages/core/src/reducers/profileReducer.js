import types from '../constants/actionTypes';
import initialState from './initialState';

export default function profileReducer(profile = initialState.profile, { type, payload }) {
    switch (type) {
        case types.PROFILE_GET_SUCCESS:
            return { data: payload };
        case types.PROFILE_RESET:
            return initialState.profile;
        default:
            return profile;
    }
}
