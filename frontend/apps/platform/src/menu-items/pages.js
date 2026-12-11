const page = (path, title) => ({ path, title });

export const PAGES = {
    dashboard: page('/dashboard', '控制台'),
    menu: page('/menu', '菜單管理'),
    role: page('/role', '角色管理'),
    user: page('/user', '用戶管理'),
    department: page('/department', '部門管理'),
    api: page('/api', '接口管理'),
    dictionary: page('/dictionary', '字典管理'),
    oauth: page('/oauth', '第三方登入管理'),
    token: page('/token', '令牌管理'),
    position: page('/position', '職位管理'),
    tenant: page('/tenant', '租戶管理'),
    plan: page('/plan', '租戶套餐管理')
};
