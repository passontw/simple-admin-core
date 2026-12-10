import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { createAppContext, DEV_CREDENTIALS, loginRequest, MOCK_CAPTCHA, selectIsAuthenticated } from '@sa/core';
import { AppRoot } from '@sa/features';

import { routes } from '../routes';

const signedInContext = async () => {
    const context = createAppContext('tenant');
    context.store.dispatch(loginRequest('account', { ...DEV_CREDENTIALS.tenant, captcha: MOCK_CAPTCHA }));
    await vi.waitFor(() => expect(selectIsAuthenticated(context.store.getState(), 'tenant')).toBe(true));
    return context;
};

const open = (context, path) => {
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    render(
        <AppRoot context={context}>
            <RouterProvider router={router} />
        </AppRoot>
    );
    return router;
};

describe('tenant route gating', () => {
    beforeEach(() => {
        sessionStorage.clear();
        localStorage.clear();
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
        const router = open(createAppContext('tenant'), '/user');

        await vi.waitFor(() => expect(router.state.location.pathname).toBe('/login'));
    });

    it('should not accept a platform session', () => {
        sessionStorage.setItem(
            'sa.tenant.auth',
            JSON.stringify({ session: { token: 'mock|platform|1', scope: 'platform', company: 'admin', user: { features: ['user'] } } })
        );
        const router = open(createAppContext('tenant'), '/user');

        expect(router.state.location.pathname).toBe('/login');
    });
});
