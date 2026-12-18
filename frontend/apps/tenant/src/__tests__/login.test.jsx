import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { configureStore, selectIsAuthenticated } from '@sa/core';
import { AppRoot } from '@sa/features';

import { DEV_CREDENTIALS, MOCK_CAPTCHA } from '../../../../packages/core/src/mock/seed';
import { routes } from '../routes';

const open = ({ store, persistor }, path) => {
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    render(
        <AppRoot store={store} persistor={persistor}>
            <RouterProvider router={router} />
        </AppRoot>
    );
    return router;
};

const fillAndSubmit = async ({ username, password, captcha = MOCK_CAPTCHA } = {}) => {
    const usernameInput = await screen.findByLabelText('帳號');
    if (username) fireEvent.change(usernameInput, { target: { value: username } });
    if (password) fireEvent.change(screen.getByLabelText('密碼'), { target: { value: password } });
    fireEvent.change(screen.getByLabelText('驗證碼'), { target: { value: captcha } });
    fireEvent.click(screen.getByRole('button', { name: '登入' }));
};

describe('LoginScreen', () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    it('應只顯示帳號、密碼、驗證碼欄位，不顯示企業名稱或登入模式切換', async () => {
        open(configureStore('tenant'), '/login');

        expect(await screen.findByLabelText('帳號')).toBeInTheDocument();
        expect(screen.getByLabelText('密碼')).toBeInTheDocument();
        expect(screen.getByLabelText('驗證碼')).toBeInTheDocument();
        expect(screen.queryByLabelText('企業名稱')).not.toBeInTheDocument();
        expect(screen.queryByText('手機號碼')).not.toBeInTheDocument();
        expect(screen.queryByText('電子信箱')).not.toBeInTheDocument();
    });

    it('應在勾選記住帳號後登入，將帳號存入 store', async () => {
        const context = configureStore('tenant');
        open(context, '/login');

        await screen.findByLabelText('帳號');
        fireEvent.change(screen.getByLabelText('帳號'), { target: { value: DEV_CREDENTIALS.tenant.username } });
        fireEvent.change(screen.getByLabelText('密碼'), { target: { value: DEV_CREDENTIALS.tenant.password } });
        fireEvent.change(screen.getByLabelText('驗證碼'), { target: { value: MOCK_CAPTCHA } });
        fireEvent.click(screen.getByRole('checkbox'));
        fireEvent.click(screen.getByRole('button', { name: '登入' }));

        await vi.waitFor(() =>
            expect(context.store.getState().rememberedAccount).toEqual({ username: DEV_CREDENTIALS.tenant.username })
        );
    });

    it('應可點擊忘記密碼連結並跳轉至 /forgot-password', async () => {
        const router = open(configureStore('tenant'), '/login');

        await screen.findByLabelText('帳號');
        fireEvent.click(screen.getByText('忘記密碼？'));

        await vi.waitFor(() => expect(router.state.location.pathname).toBe('/forgot-password'));
    });

    it('應可點擊建立帳號連結並跳轉至 /register', async () => {
        const router = open(configureStore('tenant'), '/login');

        await screen.findByLabelText('帳號');
        fireEvent.click(screen.getByText('建立帳號'));

        await vi.waitFor(() => expect(router.state.location.pathname).toBe('/register'));
    });

    it('應在 Mock 環境使用帳號密碼登入成功並跳轉離開登入頁', async () => {
        const context = configureStore('tenant');
        const router = open(context, '/login');

        await fillAndSubmit({
            username: DEV_CREDENTIALS.tenant.username,
            password: DEV_CREDENTIALS.tenant.password
        });

        await vi.waitFor(() => expect(selectIsAuthenticated(context.store.getState())).toBe(true));
        await vi.waitFor(() => expect(router.state.location.pathname).not.toBe('/login'));
    });
});
