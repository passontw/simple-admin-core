import { expectSaga } from 'redux-saga-test-plan';

import { authReducer, AUTH, initialAuth, loginRequest, loginSaga, selectIsAuthenticated } from '../store/auth';
import { createMockApi } from '../mock/createMockApi';
import { DEV_CREDENTIALS, MOCK_CAPTCHA } from '../mock/seed';

describe('loginSaga', () => {
    const values = { ...DEV_CREDENTIALS.tenant, captcha: MOCK_CAPTCHA };

    it('should store a session bound to the application scope', async () => {
        let token;
        const api = createMockApi('tenant', { getToken: () => token });
        const reducer = (state, action) => {
            const next = authReducer(state, action);
            token = next.session?.token;
            return next;
        };

        const { storeState } = await expectSaga(loginSaga, api, 'tenant', loginRequest('account', values))
            .withReducer(reducer, initialAuth)
            .run();

        expect(storeState.session).toMatchObject({ scope: 'tenant', company: '測試企業', user: { features: ['user'] } });
        expect(selectIsAuthenticated({ auth: storeState }, 'tenant')).toBe(true);
        expect(selectIsAuthenticated({ auth: storeState }, 'platform')).toBe(false);
    });

    it('should report the failure message', async () => {
        const api = createMockApi('tenant');

        await expectSaga(loginSaga, api, 'tenant', loginRequest('account', { ...values, password: 'wrong-password' }))
            .put({ type: AUTH.LOGIN_FAILURE, payload: '帳號或密碼錯誤' })
            .run();
    });
});
