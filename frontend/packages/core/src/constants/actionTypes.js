/** 清單領域：state 的鍵 => action type 前綴 */
export const CRUD_DOMAINS = {
    user: 'USER',
    role: 'ROLE',
    department: 'DEPARTMENT',
    position: 'POSITION',
    menu: 'MENU',
    endpoint: 'ENDPOINT',
    dictionary: 'DICTIONARY',
    dictionaryDetail: 'DICTIONARY_DETAIL',
    oauthProvider: 'OAUTH_PROVIDER',
    token: 'TOKEN',
    tenant: 'TENANT',
    plan: 'PLAN'
};

const CRUD_OPERATIONS = ['LIST', 'OPTIONS', 'CREATE', 'UPDATE', 'REMOVE'];

export const basicAsyncActionTypes = [
    ...Object.values(CRUD_DOMAINS).flatMap((domain) => CRUD_OPERATIONS.map((operation) => `${domain}_${operation}`)),
    'SIGN_IN',
    'SIGN_UP',
    'RESET_PASSWORD',
    'SEND_CAPTCHA',
    'LOGIN_HINTS_GET',
    'USER_INFO_GET',
    'UNLOCK',
    'DASHBOARD_GET',
    'PROFILE_GET',
    'PROFILE_UPDATE',
    'PASSWORD_CHANGE',
    'ACCESS_TOKEN_COPY',
    'USER_FORCE_LOGOUT',
    'TENANT_REAUTHORIZE',
    'DICTIONARY_GET',
    'AUTHORITY_GET',
    'AUTHORITY_SAVE'
];

const syncActionTypes = [
    ...Object.values(CRUD_DOMAINS).map((domain) => `${domain}_RESET`),
    'SIGN_IN_TOKEN',
    'SIGN_OUT',
    'LOGOUT_REQUEST',
    'LOCK',
    'ACCOUNT_REMEMBER',
    'CACHE_CLEAR',
    'CUSTOMIZATION_SET',
    'CUSTOMIZATION_COPY',
    'NOTIFY',
    'NOTIFY_CLOSE',
    'PROFILE_RESET',
    'AUTHORITY_RESET',
    'START_FETCHING',
    'STOP_FETCHING'
];

const asyncActionTypes = basicAsyncActionTypes.flatMap((type) => [type, `${type}_SUCCESS`, `${type}_ERROR`]);

export default Object.fromEntries([...asyncActionTypes, ...syncActionTypes].map((type) => [type, type]));
