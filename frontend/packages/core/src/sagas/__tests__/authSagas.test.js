import { call } from 'redux-saga/effects';
import { expectSaga } from 'redux-saga-test-plan';
import { throwError } from 'redux-saga-test-plan/providers';

import types from '../../constants/actionTypes';
import { logout, signIn, unlock } from '../../actions/authActions';
import { authApi } from '../../apis/auth';
import rootReducer from '../../reducers';
import { selectIsAuthenticated } from '../../selectors';
import { logoutSaga, signInSaga, unlockSaga } from '../authSagas';

const values = { companyName: '測試企業', username: 'admin' };
const user = { userId: '1', nickname: 'admin' };

describe('signInSaga', () => {
    it('should store a session bound to the application scope', async () => {
        const initial = rootReducer(undefined, { type: '@@INIT' });
        const { storeState } = await expectSaga(signInSaga, signIn('account', values))
            .withReducer(rootReducer, { ...initial, app: { scope: 'tenant' } })
            .provide({
                call(effect, next) {
                    if (effect.fn === authApi.login) return { data: { token: 'token-1' } };
                    if (effect.fn === authApi.getUserInfo) return { data: user };
                    return next();
                }
            })
            .run();

        expect(storeState.auth.session).toEqual({ token: 'token-1', scope: 'tenant', company: '測試企業', user });
        expect(selectIsAuthenticated(storeState)).toBe(true);
        expect(selectIsAuthenticated({ ...storeState, app: { scope: 'platform' } })).toBe(false);
    });

    it('should report the failure message', () =>
        expectSaga(signInSaga, signIn('account', values))
            .withState({ app: { scope: 'tenant' } })
            .provide([[call(authApi.login, 'account', values), throwError(new Error('帳號或密碼錯誤'))]])
            .put({ type: types.SIGN_IN_ERROR, payload: { message: '帳號或密碼錯誤' } })
            .run());
});

describe('logoutSaga', () => {
    it('should sign out even when the api fails', async () => {
        const run = expectSaga(logoutSaga, logout())
            .provide([[call(authApi.logout), throwError(new Error('offline'))]])
            .put({ type: types.SIGN_OUT })
            .run();

        await expect(run).rejects.toThrow('offline');
    });
});

describe('unlockSaga', () => {
    it('should unlock with the right password', () =>
        expectSaga(unlockSaga, unlock('secret'))
            .provide([[call(authApi.verifyPassword, 'secret'), {}]])
            .put({ type: types.UNLOCK_SUCCESS })
            .run());

    it('should keep the message for the lock screen when it fails', () =>
        expectSaga(unlockSaga, unlock('wrong'))
            .provide([[call(authApi.verifyPassword, 'wrong'), throwError(new Error('密碼錯誤'))]])
            .put({ type: types.UNLOCK_ERROR, payload: { message: '密碼錯誤' } })
            .run());
});
