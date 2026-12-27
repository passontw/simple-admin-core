import types from '../../constants/actionTypes';
import fetchingReducer from '../fetchingReducer';
import initialState from '../initialState';

describe('fetchingReducer', () => {
  it('無對應 action 時回傳預設 initial state', () => {
    expect(fetchingReducer(undefined, { type: '@@INIT' })).toEqual(initialState.fetching);
  });

  it('START_FETCHING 將 action type 加入 pendingActionTypes', () => {
    const state = fetchingReducer(initialState.fetching, {
      type: types.START_FETCHING,
      payload: types.SIGN_IN,
    });

    expect(state).toEqual({ pendingActionTypes: [types.SIGN_IN] });
  });

  it('START_FETCHING 可重複加入多個 action type', () => {
    const state = fetchingReducer(
      { pendingActionTypes: [types.SIGN_IN] },
      { type: types.START_FETCHING, payload: types.UPDATE_USER },
    );

    expect(state).toEqual({ pendingActionTypes: [types.SIGN_IN, types.UPDATE_USER] });
  });

  it('STOP_FETCHING 移除對應的 action type', () => {
    const state = fetchingReducer(
      { pendingActionTypes: [types.SIGN_IN, types.UPDATE_USER] },
      { type: types.STOP_FETCHING, payload: types.SIGN_IN },
    );

    expect(state).toEqual({ pendingActionTypes: [types.UPDATE_USER] });
  });

  it('STOP_FETCHING 移除不存在的 action type時維持原狀', () => {
    const original = { pendingActionTypes: [types.SIGN_IN] };

    const state = fetchingReducer(original, {
      type: types.STOP_FETCHING,
      payload: types.UPDATE_USER,
    });

    expect(state).toEqual(original);
  });

  it('不認識的 action type 回傳原本的 state', () => {
    const original = { pendingActionTypes: [types.SIGN_IN] };

    const state = fetchingReducer(original, { type: 'UNKNOWN' });

    expect(state).toBe(original);
  });
});
