import types, { basicAsyncActionTypes } from '../constants/actionTypes';

const requests = new Set(basicAsyncActionTypes);
const outcomes = new Map(basicAsyncActionTypes.flatMap((type) => [`${type}_SUCCESS`, `${type}_ERROR`].map((outcome) => [outcome, type])));

/** 必須置於 saga middleware 之前，才能在 saga 回應前記錄請求 */
export const startFetchingMiddleware = (store) => (next) => (action) => {
    if (requests.has(action.type)) store.dispatch({ type: types.START_FETCHING, payload: action.type });
    return next(action);
};

export const stopFetchingMiddleware = (store) => (next) => (action) => {
    const result = next(action);
    if (outcomes.has(action.type)) store.dispatch({ type: types.STOP_FETCHING, payload: outcomes.get(action.type) });
    return result;
};
