import { all, call, fork } from 'redux-saga/effects';

import { setupApis } from '../apis';
import { watchers } from './watcher';

export default function* rootSaga({ scope, getToken }) {
    yield call(setupApis, scope, { getToken });
    yield all(watchers.map(([watcher, ...args]) => fork(watcher, ...args)));
}
