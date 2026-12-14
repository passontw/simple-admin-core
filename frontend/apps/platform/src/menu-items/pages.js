const page = (path, title) => ({ path, title });

export const PAGES = {
    dashboard: page('/dashboard', '控制台'),
    role: page('/role', '角色管理'),
    user: page('/user', '用戶管理'),
    department: page('/department', '部門管理'),
    oauth: page('/oauth', '第三方登入管理'),
    tenant: page('/tenant', '租戶管理'),
    plan: page('/plan', '租戶套餐管理')
};
