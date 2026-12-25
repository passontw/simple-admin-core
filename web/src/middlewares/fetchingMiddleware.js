import { basicAsyncActionTypes } from 'constants/actionTypes';

const pendingTypes = basicAsyncActionTypes;
const successTypes = basicAsyncActionTypes.map((t) => `${t}_SUCCESS`);
const errorTypes = basicAsyncActionTypes.map((t) => `${t}_ERROR`);

export const startFetchingMiddleware = (store) => (next) => (action) => {
  if (pendingTypes.includes(action.type)) {
    store.dispatch({ type: 'START_FETCHING', payload: action.type });
  }
  return next(action);
};

export const stopFetchingMiddleware = (store) => (next) => (action) => {
  if (successTypes.includes(action.type) || errorTypes.includes(action.type)) {
    const baseType = action.type.replace(/_SUCCESS$|_ERROR$/, '');
    store.dispatch({ type: 'STOP_FETCHING', payload: baseType });
  }
  return next(action);
};
