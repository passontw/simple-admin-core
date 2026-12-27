import types from 'constants/actionTypes';
import { startFetchingMiddleware, stopFetchingMiddleware } from '../fetchingMiddleware';

describe('startFetchingMiddleware', () => {
  it('should dispatch START_FETCHING when a pending action type passes through', () => {
    const store = { dispatch: vi.fn() };
    const next = vi.fn();
    const action = { type: types.SIGN_IN, payload: {} };

    startFetchingMiddleware(store)(next)(action);

    expect(store.dispatch).toHaveBeenCalledWith({ type: 'START_FETCHING', payload: types.SIGN_IN });
    expect(next).toHaveBeenCalledWith(action);
  });

  it('should not dispatch START_FETCHING for an action that is not a pending type', () => {
    const store = { dispatch: vi.fn() };
    const next = vi.fn();
    const action = { type: types.SIGN_OUT };

    startFetchingMiddleware(store)(next)(action);

    expect(store.dispatch).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(action);
  });
});

describe('stopFetchingMiddleware', () => {
  it('should dispatch STOP_FETCHING with the base type on a success action', () => {
    const store = { dispatch: vi.fn() };
    const next = vi.fn();
    const action = { type: types.SIGN_IN_SUCCESS, payload: {} };

    stopFetchingMiddleware(store)(next)(action);

    expect(store.dispatch).toHaveBeenCalledWith({ type: 'STOP_FETCHING', payload: types.SIGN_IN });
    expect(next).toHaveBeenCalledWith(action);
  });

  it('should dispatch STOP_FETCHING with the base type on an error action', () => {
    const store = { dispatch: vi.fn() };
    const next = vi.fn();
    const action = { type: types.SIGN_IN_ERROR, payload: { message: 'failed' } };

    stopFetchingMiddleware(store)(next)(action);

    expect(store.dispatch).toHaveBeenCalledWith({ type: 'STOP_FETCHING', payload: types.SIGN_IN });
    expect(next).toHaveBeenCalledWith(action);
  });

  it('should not dispatch STOP_FETCHING for an action that is neither success nor error', () => {
    const store = { dispatch: vi.fn() };
    const next = vi.fn();
    const action = { type: types.SIGN_IN, payload: {} };

    stopFetchingMiddleware(store)(next)(action);

    expect(store.dispatch).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(action);
  });
});
