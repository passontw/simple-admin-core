import { http } from './http';

const crud = (resource, { idKey = 'id', listMethod = 'post', getByIdPath } = {}) => ({
    list: (params) => http[listMethod](`/${resource}/list`, params),
    getById: (id) => http.post(getByIdPath ?? `/${resource}`, { [idKey]: id }),
    create: (values) => http.post(`/${resource}/create`, values),
    update: (values) => http.post(`/${resource}/update`, values),
    remove: (ids) => http.post(`/${resource}/delete`, { ids })
});

const roleAuthorityApi = () => ({
    getMenuIds: (id) =>
        http.post('/authority/menu/role', { id }).then((res) => ({ ...res, data: res.data?.menuIds ?? [] })),
    saveMenuIds: (id, menuIds) => http.post('/authority/menu/create_or_update', { roleId: id, menuIds }),
    getApis: (id) =>
        http.post('/authority/api/role', { id }).then((res) => ({ ...res, data: res.data?.data ?? [] })),
    saveApis: (id, apis) => http.post('/authority/api/create_or_update', { roleId: id, data: apis })
});

const planAuthorityApi = () => ({
    getMenuIds: (id) =>
        http.post('/authority/menu/plan/list', { id }).then((res) => ({ ...res, data: res.data?.menuIds ?? [] })),
    saveMenuIds: (id, menuIds) => http.post('/authority/menu/plan', { planId: id, menuIds }),
    getApis: (id) =>
        http.post('/authority/api/plan/list', { id }).then((res) => ({ ...res, data: res.data?.data ?? [] })),
    saveApis: (id, apis) => http.post('/authority/api/plan', { planId: id, apiIds: apis.map((a) => a.id) })
});

const authApi = (scope) => ({
    getCaptcha: () => http.get('/captcha'),
    getSmsCaptcha: (phoneNumber) => http.post('/captcha/sms', { phoneNumber }),
    getEmailCaptcha: (email) => http.post('/captcha/email', { email }),

    login: (mode, values) => {
        if (mode === 'phone') return http.post('/user/login_by_sms', { phoneNumber: values.phoneNumber, captcha: values.captcha });
        if (mode === 'email') return http.post('/user/login_by_email', { email: values.email, captcha: values.captcha });
        return http.post('/user/login', {
            username: values.username,
            password: values.password,
            captchaId: values.captchaId,
            captcha: values.captcha,
            ...(values.companyName && { companyName: values.companyName }),
            ...(values.lockScreen && { lockScreen: values.lockScreen })
        });
    },

    register: (mode, values) => {
        if (mode === 'phone') return http.post('/user/register_by_sms', { username: values.username, password: values.password, captcha: values.captcha, phoneNumber: values.phoneNumber });
        if (mode === 'email') return http.post('/user/register_by_email', { username: values.username, password: values.password, captcha: values.captcha, email: values.email });
        return http.post('/user/register', {
            username: values.username,
            password: values.password,
            captchaId: values.captchaId,
            captcha: values.captcha,
            email: values.email,
            ...(values.companyName && { companyName: values.companyName })
        });
    },

    resetPassword: (mode, values) => {
        if (mode === 'phone') return http.post('/user/reset_password_by_sms', { phoneNumber: values.phoneNumber, captcha: values.captcha, password: values.password });
        return http.post('/user/reset_password_by_email', { email: values.email, captcha: values.captcha, password: values.password });
    },

    getUserInfo: () =>
        http.get('/user/info').then((res) => ({
            ...res,
            data: {
                userId: res.data?.userId,
                username: res.data?.username,
                nickname: res.data?.nickname,
                avatar: res.data?.avatar,
                homePath: res.data?.homePath,
                roleName: res.data?.roleName ?? [],
                departmentName: res.data?.departmentName ?? '',
                companyName: res.data?.companyName ?? '',
                features: res.data?.features ?? [],
                ...(scope === 'tenant' && { features: res.data?.features ?? [] })
            }
        })),

    logout: () => http.get('/user/logout'),

    verifyPassword: (password) => http.post('/user/change_password', { oldPassword: password, newPassword: password }).catch(() => { throw new Error('密碼錯誤'); }),

    changePassword: ({ oldPassword, newPassword }) => http.post('/user/change_password', { oldPassword, newPassword }),

    getProfile: () => http.get('/user/profile'),

    updateProfile: (profile) => http.post('/user/profile', profile),

    accessToken: () =>
        http.get('/user/access_token').then((res) => ({
            ...res,
            data: { token: res.data?.token, expire: res.data?.expiredAt }
        }))
});

export const createRealApi = (scope) => {
    const shared = {
        auth: authApi(scope),
        dashboard: { get: () => http.get('/version').then((res) => ({ ...res, data: { version: res.data?.version ?? '' } })) },
        user: {
            ...crud('user', { idKey: 'id' }),
            list: (params) => http.post('/user/list', params),
            getById: (id) => http.post('/user', { id }),
            remove: (ids) => http.post('/user/delete', { ids }),
            forceLogout: (id) => http.post('/token/logout', { id })
        },
        role: crud('role'),
        department: { ...crud('department'), list: (params) => http.post('/department/list', params) },
        position: { ...crud('position'), list: (params) => http.post('/position/list', params) },
        menu: {
            list: () => http.get('/menu/list'),
            getById: () => Promise.resolve({ code: 0, msg: '成功', data: {} }),
            create: (values) => http.post('/menu/create', values),
            update: (values) => http.post('/menu/update', values),
            remove: (ids) => http.post('/menu/delete', { ids })
        },
        endpoint: crud('api'),
        roleAuthority: roleAuthorityApi()
    };

    if (scope !== 'platform') return shared;

    return {
        ...shared,
        dictionary: crud('dictionary'),
        dictionaryDetail: {
            ...crud('dictionary_detail'),
            list: (params) => http.post('/dictionary_detail/list', params)
        },
        oauthProvider: crud('oauth_provider'),
        token: {
            ...crud('token', { idKey: 'id' }),
            list: (params) => http.post('/token/list', params),
            getById: (id) => http.post('/token', { id }),
            remove: (ids) => http.post('/token/delete', { ids })
        },
        tenant: {
            ...crud('tenant'),
            reauthorizeAdmin: () => Promise.resolve({ code: 0, msg: '功能尚未實作', data: undefined })
        },
        plan: crud('plan'),
        planAuthority: planAuthorityApi()
    };
};
