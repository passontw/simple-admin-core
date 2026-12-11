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
    // null 表示未自選，沿用主題預設圓角
    borderRadius: null,
    language: 'zh-TW'
};

const initialState = {
    app: { scope: 'platform' },
    auth: authState,
    authority: { rows: [], value: null },
    crud: crudState,
    customization: customizationState,
    dashboard: { version: '' },
    fetching: { pendingActionTypes: [] },
    notification: null,
    profile: { data: null },
    rememberedAccount: null
};

export default initialState;
