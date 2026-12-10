export const API_GROUPS = [
    ['plan', '租戶套餐'],
    ['tenant', '租戶'],
    ['department', '部門'],
    ['user', '用戶'],
    ['role', '角色'],
    ['position', '職位'],
    ['menu', '菜單'],
    ['api', '接口'],
    ['dictionary', '字典'],
    ['dictionary_detail', '鍵值'],
    ['oauth_provider', '第三方'],
    ['token', '令牌']
];

export const API_GROUP_LABELS = Object.fromEntries(API_GROUPS.map(([group, noun]) => [group, `${noun}管理`]));
