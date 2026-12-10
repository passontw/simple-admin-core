const crudState = {
    rows: [],
    total: 0,
    query: null,
    loaded: false,
    options: []
};

const authState = {
    session: null,
    locked: false,
    pending: false,
    error: null,
    unlockError: null
};

const customizationState = {
    mode: 'light',
    darkSidebar: false,
    darkHeader: false,
    primary: 'blue',
    borderRadius: 12,
    language: 'zh-TW',
    sidebarOpen: true
};

const initialState = {
    app: { scope: 'platform' },
    auth: authState,
    authority: { rows: [], value: null },
    crud: crudState,
    customization: customizationState,
    dashboard: { version: '' },
    fetching: { pendingActionTypes: [] },
    loginHints: { captcha: '', credentials: {} },
    notification: null,
    profile: { data: null },
    rememberedAccount: null
};

export default initialState;
