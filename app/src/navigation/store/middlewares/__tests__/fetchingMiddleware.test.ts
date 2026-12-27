import types, { basicAsyncActionTypes } from '../../constants/actionTypes';
import { startFetchingMiddleware, stopFetchingMiddleware } from '../fetchingMiddleware';

const createStore = () => ({
  dispatch: jest.fn(),
  getState: jest.fn(),
});

describe('startFetchingMiddleware', () => {
  it('basic async action 觸發時 dispatch START_FETCHING', () => {
    const store = createStore();
    const next = jest.fn();
    const action = { type: basicAsyncActionTypes[0] };

    startFetchingMiddleware(store as any)(next)(action);

    expect(store.dispatch).toHaveBeenCalledWith({
      type: types.START_FETCHING,
      payload: basicAsyncActionTypes[0],
    });
    expect(next).toHaveBeenCalledWith(action);
  });

  it('非 basic async action 不觸發 dispatch', () => {
    const store = createStore();
    const next = jest.fn();
    const action = { type: types.UPDATE_USER };

    startFetchingMiddleware(store as any)(next)(action);

    expect(store.dispatch).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(action);
  });

  it('非帶有 type 字串的 action 直接放行且不拋錯', () => {
    const store = createStore();
    const next = jest.fn();
    const action = 123;

    startFetchingMiddleware(store as any)(next)(action);

    expect(store.dispatch).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(action);
  });
});

describe('stopFetchingMiddleware', () => {
  it('_SUCCESS 結尾且為 basic async action 時 dispatch STOP_FETCHING', () => {
    const store = createStore();
    const next = jest.fn();
    const action = { type: `${basicAsyncActionTypes[0]}_SUCCESS` };

    stopFetchingMiddleware(store as any)(next)(action);

    expect(store.dispatch).toHaveBeenCalledWith({
      type: types.STOP_FETCHING,
      payload: basicAsyncActionTypes[0],
    });
    expect(next).toHaveBeenCalledWith(action);
  });

  it('_ERROR 結尾且為 basic async action 時 dispatch STOP_FETCHING', () => {
    const store = createStore();
    const next = jest.fn();
    const action = { type: `${basicAsyncActionTypes[0]}_ERROR` };

    stopFetchingMiddleware(store as any)(next)(action);

    expect(store.dispatch).toHaveBeenCalledWith({
      type: types.STOP_FETCHING,
      payload: basicAsyncActionTypes[0],
    });
  });

  it('非 _SUCCESS/_ERROR 結尾不觸發 dispatch', () => {
    const store = createStore();
    const next = jest.fn();
    const action = { type: basicAsyncActionTypes[0] };

    stopFetchingMiddleware(store as any)(next)(action);

    expect(store.dispatch).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(action);
  });

  it('_SUCCESS 結尾但去除後綴非 basic async action 時不觸發 dispatch', () => {
    const store = createStore();
    const next = jest.fn();
    const action = { type: 'UNKNOWN_SUCCESS' };

    stopFetchingMiddleware(store as any)(next)(action);

    expect(store.dispatch).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(action);
  });

  it('非帶有 type 字串的 action 直接放行且不拋錯', () => {
    const store = createStore();
    const next = jest.fn();
    const action = null;

    stopFetchingMiddleware(store as any)(next)(action);

    expect(store.dispatch).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(action);
  });
});
