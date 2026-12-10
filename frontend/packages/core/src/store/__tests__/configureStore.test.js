import { signIn } from '../../actions/authActions';
import { changeCustomization } from '../../actions/customizationActions';
import { positionActions } from '../../actions/positionActions';
import types from '../../constants/actionTypes';
import { DEV_CREDENTIALS, MOCK_CAPTCHA } from '../../mock/seed';
import { selectIsAuthenticated, selectIsFetching } from '../../selectors';
import { configureStore } from '../configureStore';

const values = { ...DEV_CREDENTIALS.platform, captcha: MOCK_CAPTCHA };

describe('configureStore', () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    const startStore = async () => {
        const configured = configureStore('platform');
        await vi.waitFor(() => expect(configured.persistor.getState().bootstrapped).toBe(true));
        return configured;
    };

    const signInAndFlush = async ({ store, persistor }) => {
        store.dispatch(signIn('account', values));
        await vi.waitFor(() => expect(selectIsAuthenticated(store.getState())).toBe(true));
        await persistor.flush();
    };

    it('should sign in through saga and apis', async () => {
        const { store } = configureStore('platform');

        store.dispatch(signIn('account', values));

        await vi.waitFor(() => expect(selectIsAuthenticated(store.getState())).toBe(true));
    });

    it('should be fetching until the list arrives', async () => {
        const { store } = configureStore('platform');

        store.dispatch(positionActions.list({ page: 1, pageSize: 20 }));

        expect(selectIsFetching(store.getState(), types.POSITION_LIST)).toBe(true);
        await vi.waitFor(() => expect(selectIsFetching(store.getState(), types.POSITION_LIST)).toBe(false));
        expect(store.getState().position.total).toBe(1);
    });

    it('should keep the session in sessionStorage only', async () => {
        const configured = await startStore();

        configured.store.dispatch(changeCustomization({ mode: 'dark' }));
        await signInAndFlush(configured);

        const saved = JSON.parse(localStorage.getItem('persist:sa.platform'));
        expect(JSON.parse(saved.customization).mode).toBe('dark');
        expect(saved).not.toHaveProperty('auth');
        expect(saved).not.toHaveProperty('fetching');
        expect(sessionStorage.getItem('persist:sa.platform.auth')).toContain('token');
    });

    it('should restore the session after a reload', async () => {
        await signInAndFlush(await startStore());

        const { store } = await startStore();

        expect(selectIsAuthenticated(store.getState())).toBe(true);
    });

    it('should forget the session after signing out and persist the next sign in', async () => {
        const configured = await startStore();
        await signInAndFlush(configured);

        configured.store.dispatch({ type: types.SIGN_OUT });
        await configured.persistor.flush();
        // 重新建立 store 代表重新整理；mock apis 隨最新的 store 重建
        const reloaded = await startStore();
        expect(selectIsAuthenticated(reloaded.store.getState())).toBe(false);

        await signInAndFlush(reloaded);
        expect(selectIsAuthenticated((await startStore()).store.getState())).toBe(true);
    });
});
