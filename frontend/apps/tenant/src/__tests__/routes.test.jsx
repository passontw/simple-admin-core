import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { configureStore, selectIsAuthenticated, signIn } from '@sa/core';
import { AppRoot } from '@sa/features';

import { DEV_CREDENTIALS, MOCK_CAPTCHA } from '../../../../packages/core/src/mock/seed';
import { routes } from '../routes';

const signedInContext = async () => {
    const context = configureStore('tenant');
    context.store.dispatch(signIn('account', { ...DEV_CREDENTIALS.tenant, captcha: MOCK_CAPTCHA }));
    await vi.waitFor(() => expect(selectIsAuthenticated(context.store.getState())).toBe(true));
    return context;
};

const open = ({ store, persistor }, path) => {
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    render(
        <AppRoot store={store} persistor={persistor}>
            <RouterProvider router={router} />
        </AppRoot>
    );
    return router;
};

describe('tenant route gating', () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    it('should show an authorized feature', async () => {
        open(await signedInContext(), '/user');

        expect(await screen.findByRole('button', { name: '新增用戶' })).toBeInTheDocument();
    });

    it.each(['/role', '/department', '/position', '/menu', '/tenant', '/dictionary/1'])(
        'should show the plan notice for %s',
        async (path) => {
            open(await signedInContext(), path);

            expect(await screen.findByText('目前套餐未包含此功能')).toBeInTheDocument();
        }
    );

    it('should redirect to login without a session', async () => {
        const router = open(configureStore('tenant'), '/user');

        await vi.waitFor(() => expect(router.state.location.pathname).toBe('/login'));
    });

    it('should not accept a platform session', async () => {
        const context = configureStore('tenant');
        context.store.dispatch({ type: 'SIGN_IN_TOKEN', payload: { token: 'mock|platform|1', scope: 'platform', company: 'admin' } });
        context.store.dispatch({ type: 'SIGN_IN_SUCCESS', payload: { features: ['user'] } });
        const router = open(context, '/user');

        await vi.waitFor(() => expect(router.state.location.pathname).toBe('/login'));
    });
});
