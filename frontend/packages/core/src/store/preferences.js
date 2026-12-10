const PREFERENCES_CHANGE = 'preferences/change';

export const changePreferences = (changes) => ({ type: PREFERENCES_CHANGE, payload: changes });

export const initialPreferences = {
    mode: 'light',
    darkSidebar: false,
    darkHeader: false,
    primary: 'blue',
    borderRadius: 12,
    language: 'zh-TW',
    sidebarOpen: true
};

export const preferencesReducer = (state = initialPreferences, { type, payload }) =>
    type === PREFERENCES_CHANGE ? { ...state, ...payload } : state;
