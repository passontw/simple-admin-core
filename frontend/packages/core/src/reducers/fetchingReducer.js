import types from '../constants/actionTypes';
import initialState from './initialState';

export default function fetchingReducer(fetching = initialState.fetching, { type, payload }) {
    switch (type) {
        case types.START_FETCHING:
            return fetching.pendingActionTypes.includes(payload)
                ? fetching
                : { pendingActionTypes: [...fetching.pendingActionTypes, payload] };
        case types.STOP_FETCHING:
            return { pendingActionTypes: fetching.pendingActionTypes.filter((pending) => pending !== payload) };
        default:
            return fetching;
    }
}
