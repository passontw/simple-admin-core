import types from '../../constants/actionTypes';
import { positionActions } from '../../actions/positionActions';
import { createCrudReducer } from '../createCrudReducer';
import authReducer from '../authReducer';
import fetchingReducer from '../fetchingReducer';
import initialState from '../initialState';
import rootReducer from '..';

describe('createCrudReducer', () => {
    const reducer = createCrudReducer('position');

    it('should keep the query, then store the result', () => {
        const query = { page: 2 };
        const requested = reducer(undefined, positionActions.list(query));
        const loaded = reducer(requested, { type: types.POSITION_LIST_SUCCESS, payload: { data: [{ id: 1 }], total: 21 } });

        expect(loaded).toMatchObject({ query, rows: [{ id: 1 }], total: 21, loaded: true });
        expect(reducer(loaded, positionActions.reset())).toEqual(initialState.crud);
    });

    it('should keep the previous rows when a reload fails', () => {
        const state = { ...initialState.crud, rows: [{ id: 1 }], total: 1 };

        expect(reducer(state, { type: types.POSITION_LIST_ERROR })).toMatchObject({ rows: [{ id: 1 }], loaded: true });
    });

    it('should ignore other domains', () => {
        expect(reducer(initialState.crud, { type: types.ROLE_LIST_SUCCESS, payload: { data: [1], total: 1 } })).toBe(initialState.crud);
    });
});

describe('authReducer', () => {
    it('should drop the session when sign in fails', () => {
        const state = { ...initialState.auth, pending: true, session: { token: 't' } };

        expect(authReducer(state, { type: types.SIGN_IN_ERROR, payload: { message: '失敗' } })).toEqual({
            ...initialState.auth,
            error: '失敗'
        });
    });

    it('should only unlock after verification succeeds', () => {
        const locked = authReducer(initialState.auth, { type: types.LOCK });
        const failed = authReducer(locked, { type: types.UNLOCK_ERROR, payload: { message: '密碼錯誤' } });

        expect(failed).toMatchObject({ locked: true, unlockError: '密碼錯誤' });
        expect(authReducer(failed, { type: types.UNLOCK_SUCCESS })).toMatchObject({ locked: false, unlockError: null });
    });
});

describe('fetchingReducer', () => {
    it('should track each pending action type once', () => {
        const start = { type: types.START_FETCHING, payload: types.USER_LIST };
        const state = fetchingReducer(fetchingReducer(undefined, start), start);

        expect(state.pendingActionTypes).toEqual([types.USER_LIST]);
        expect(fetchingReducer(state, { type: types.STOP_FETCHING, payload: types.USER_LIST }).pendingActionTypes).toEqual([]);
    });
});

describe('rootReducer', () => {
    it('should clear account data on sign out and keep device settings', () => {
        const state = {
            ...rootReducer(undefined, { type: '@@INIT' }),
            app: { scope: 'tenant' },
            customization: { ...initialState.customization, mode: 'dark' },
            rememberedAccount: { username: 'admin' }
        };
        state.user = { ...state.user, rows: [{ id: 1 }] };

        const next = rootReducer(state, { type: types.SIGN_OUT });

        expect(next.user.rows).toEqual([]);
        expect(next.app).toEqual({ scope: 'tenant' });
        expect(next.customization.mode).toBe('dark');
        expect(next.rememberedAccount).toEqual({ username: 'admin' });
    });
});
