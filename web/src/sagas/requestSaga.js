import { call, put } from 'redux-saga/effects';
import { getSagaErrorMessage } from './sagaErrorHandler';

export const successAction = (baseType, payload) => ({ type: `${baseType}_SUCCESS`, payload });

export const errorAction = (baseType, error) => ({
  type: `${baseType}_ERROR`,
  payload: { message: getSagaErrorMessage(error) },
});

/** 以 baseType 與 api 建立 saga：成功 put {baseType}_SUCCESS（payload 為 api 結果），失敗 put {baseType}_ERROR */
export const createRequestSaga = (baseType, api) =>
  function* requestSaga({ payload }) {
    try {
      const result = yield call(api, payload);
      yield put(successAction(baseType, result));
    } catch (error) {
      yield put(errorAction(baseType, error));
    }
  };
