import { all } from 'redux-saga/effects';
import { watchSignInSaga } from './watcher';

export default function* rootSaga() {
  yield all([
    watchSignInSaga(),
  ]);
}
