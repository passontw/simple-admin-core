import { all } from 'redux-saga/effects';
import {
  watchSignInSaga,
  watchDashboardSaga,
  watchEmployeeSaga,
  watchRoleSaga,
} from './watcher';

export default function* rootSaga() {
  yield all([
    watchSignInSaga(),
    watchDashboardSaga(),
    watchEmployeeSaga(),
    watchRoleSaga(),
  ]);
}
