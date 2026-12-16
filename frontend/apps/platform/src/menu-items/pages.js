const page = (path, title) => ({ path, title });

export const PAGES = {
    dashboard: page('/dashboard', '儀表板'),
    role: page('/role', '角色管理'),
    user: page('/user', '用戶管理')
};
