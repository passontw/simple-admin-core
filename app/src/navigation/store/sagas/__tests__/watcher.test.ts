import { testSaga } from 'redux-saga-test-plan';
import { takeLatest } from 'redux-saga/effects';
import { REHYDRATE } from 'redux-persist';
import types from '../../constants/actionTypes';
import {
  restoreSessionSaga,
  signInSaga,
  signOutSaga,
  waitRehydrateThenRestoreSaga,
} from '../authSagas';
import {
  watchRestoreSessionSaga,
  watchSignInSaga,
  watchSignOutSaga,
} from '../watcher';

describe('watchSignInSaga', () => {
  it('以 takeLatest 監聽 SIGN_IN 並交給 signInSaga 處理', () => {
    testSaga(watchSignInSaga)
      .next()
      .takeLatest(types.SIGN_IN, signInSaga)
      .next()
      .isDone();
  });
});

describe('watchSignOutSaga', () => {
  it('以 takeLatest 監聽 SIGN_OUT_REQUEST 並交給 signOutSaga 處理', () => {
    testSaga(watchSignOutSaga)
      .next()
      .takeLatest(types.SIGN_OUT_REQUEST, signOutSaga)
      .next()
      .isDone();
  });
});

describe('watchRestoreSessionSaga', () => {
  it('委派給 waitRehydrateThenRestoreSaga 回傳的 generator', () => {
    const generator = watchRestoreSessionSaga();
    const { value, done } = generator.next();

    expect(done).toBe(false);
    expect(typeof (value as any)?.next).toBe('function');
    expect(typeof (value as any)?.[Symbol.iterator]).toBe('function');

    expect(generator.next().done).toBe(true);
  });

  it('委派的 generator 行為與 waitRehydrateThenRestoreSaga 一致：先等待 REHYDRATE', () => {
    testSaga(waitRehydrateThenRestoreSaga)
      .next()
      .take(REHYDRATE)
      .next()
      .call(restoreSessionSaga);
  });
});

describe('watcher 匯出', () => {
  it('watchSignInSaga 產生的 effect 與 redux-saga 的 takeLatest 相符', () => {
    const generator = watchSignInSaga();
    const effect = generator.next().value;

    expect(effect).toEqual(takeLatest(types.SIGN_IN, signInSaga));
  });

  it('watchSignOutSaga 產生的 effect 與 redux-saga 的 takeLatest 相符', () => {
    const generator = watchSignOutSaga();
    const effect = generator.next().value;

    expect(effect).toEqual(takeLatest(types.SIGN_OUT_REQUEST, signOutSaga));
  });
});
