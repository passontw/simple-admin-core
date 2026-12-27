import types from '../../constants/actionTypes';
import rootReducer from '../index';
import initialState from '../initialState';

describe('rootReducer', () => {
  it('組合 auth 與 fetching 兩個 reducer 的預設 initial state', () => {
    const state = rootReducer(undefined, { type: '@@INIT' });

    expect(state).toEqual({ auth: initialState.auth, fetching: initialState.fetching });
  });

  it('SIGN_IN_SUCCESS 只影響 auth，不影響 fetching', () => {
    const user = { id: 1, username: 'u', nickname: 'n' };
    const prevState = rootReducer(undefined, { type: '@@INIT' });

    const state = rootReducer(prevState, { type: types.SIGN_IN_SUCCESS, payload: { user } });

    expect(state.auth).toEqual({ ...initialState.auth, user, isAuth: true });
    expect(state.fetching).toBe(prevState.fetching);
  });

  it('START_FETCHING 只影響 fetching，不影響 auth', () => {
    const prevState = rootReducer(undefined, { type: '@@INIT' });

    const state = rootReducer(prevState, {
      type: types.START_FETCHING,
      payload: types.SIGN_IN,
    });

    expect(state.fetching).toEqual({ pendingActionTypes: [types.SIGN_IN] });
    expect(state.auth).toBe(prevState.auth);
  });
});
