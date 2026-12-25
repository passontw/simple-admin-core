import { put, call, take } from 'redux-saga/effects';
import { REHYDRATE } from 'redux-persist';
import * as SecureStore from 'expo-secure-store';
import * as api from '@/api';
import types from '../constants/actionTypes';

export const SECURE_TOKEN_KEY = 'authToken';

export const okSignIn = (member: api.Member) => ({
  type: types.SIGN_IN_SUCCESS,
  payload: { isAuth: true, user: member },
});

export const errSignIn = (message: string) => ({
  type: types.SIGN_IN_ERROR,
  payload: { message },
});

export const updateUser = (member: api.Member) => ({
  type: types.UPDATE_USER,
  payload: { user: member },
});

const errorMessage = (error: unknown) =>
  error instanceof api.ApiError ? error.message : api.NETWORK_ERROR_MESSAGE;

export function* signInSaga({ payload }: { type: string; payload: api.LoginCredentials }) {
  try {
    const { token }: api.LoginResult = yield call(api.login, payload);
    const member: api.Member = yield call(api.fetchMember, token);
    yield call([SecureStore, SecureStore.setItemAsync], SECURE_TOKEN_KEY, token);
    yield put(okSignIn(member));
  } catch (error) {
    yield put(errSignIn(errorMessage(error)));
  }
}

export function* signOutSaga() {
  const token: string | null = yield call(
    [SecureStore, SecureStore.getItemAsync],
    SECURE_TOKEN_KEY,
  );
  if (token) {
    try {
      yield call(api.logout, token);
    } catch {
      // 登出盡力而為：伺服器端失敗仍須清除本機登入狀態
    }
  }
  yield call([SecureStore, SecureStore.deleteItemAsync], SECURE_TOKEN_KEY);
  yield put({ type: types.SIGN_OUT });
}

export function* restoreSessionSaga() {
  const token: string | null = yield call(
    [SecureStore, SecureStore.getItemAsync],
    SECURE_TOKEN_KEY,
  );
  if (!token) {
    yield put({ type: types.SIGN_OUT });
    return;
  }
  try {
    const member: api.Member = yield call(api.fetchMember, token);
    yield put(updateUser(member));
  } catch (error) {
    if (error instanceof api.ApiError && error.status === 401) {
      yield call([SecureStore, SecureStore.deleteItemAsync], SECURE_TOKEN_KEY);
      yield put({ type: types.SIGN_OUT });
    }
  }
}

export function* waitRehydrateThenRestoreSaga() {
  yield take(REHYDRATE);
  yield call(restoreSessionSaga);
}
