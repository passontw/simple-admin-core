export const API_GROUPS = [
    ['user', '用戶'],
    ['role', '角色'],
    ['menu', '菜單'],
    ['api', '接口'],
    ['dictionary', '字典'],
    ['dictionary_detail', '鍵值'],
    ['token', '令牌']
];

export const API_GROUP_LABELS = Object.fromEntries(API_GROUPS.map(([group, noun]) => [group, `${noun}管理`]));
