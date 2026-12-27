import types from '../../constants/actionTypes';
import { startFetchingAction, stopFetchingAction } from '../globalActions';

describe('globalActions', () => {
  it('startFetchingAction 以 actionType 建立 START_FETCHING action', () => {
    expect(startFetchingAction(types.SIGN_IN)).toEqual({
      type: types.START_FETCHING,
      payload: types.SIGN_IN,
    });
  });

  it('stopFetchingAction 以 actionType 建立 STOP_FETCHING action', () => {
    expect(stopFetchingAction(types.SIGN_IN)).toEqual({
      type: types.STOP_FETCHING,
      payload: types.SIGN_IN,
    });
  });
});
