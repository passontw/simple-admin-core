import { fail, respond } from './response';
import { DEV_CREDENTIALS, MOCK_CAPTCHA, TENANT_FEATURES } from './seed';

const TOKEN_LIFETIME = 24 * 60 * 60 * 1000;
const DEFAULT_ROLE_ID = 2;

const IDENTITY = {
    account: (user, values) => user.username === values.username && user.password === values.password,
    phone: (user, values) => user.mobile === values.phoneNumber,
    email: (user, values) => user.email === values.email
};

export const createAuthApi = ({ scope, db, users, getToken }) => {
    const companyName = DEV_CREDENTIALS[scope].companyName;
    const sentMessage = `驗證碼已送出（示範固定值 ${MOCK_CAPTCHA}）`;

    const currentUser = () => {
        const [, tokenScope, userId] = (getToken() ?? '').split('|');
        return tokenScope === scope ? db.users.find((user) => user.id === userId) : undefined;
    };

    const withUser = (task) => {
        const user = currentUser();
        return user ? task(user) : fail('登入已失效，請重新登入', 401);
    };

    const checkCompanyAndCaptcha = (values) => {
        if (values.companyName !== undefined && values.companyName !== companyName) return '找不到此企業';
        if (values.captcha !== MOCK_CAPTCHA) return '驗證碼錯誤';
        return null;
    };

    return {
        getCaptcha: () => respond({ captchaId: 'mock-captcha-id-0001', imgPath: '' }),
        getSmsCaptcha: () => respond(undefined, sentMessage),
        getEmailCaptcha: () => respond(undefined, sentMessage),
        // 示範模式的固定驗證碼；開發模式另提供預填帳密
        getLoginHints: () => respond({ captcha: MOCK_CAPTCHA, credentials: import.meta.env.DEV ? DEV_CREDENTIALS[scope] : {} }),

        login: (mode, values) => {
            const error = checkCompanyAndCaptcha(values);
            if (error) return fail(error);
            const user = db.users.find((item) => IDENTITY[mode](item, values));
            if (!user) return fail(mode === 'account' ? '帳號或密碼錯誤' : '找不到對應的帳號');
            if (user.status !== 1) return fail('帳號已停用');
            return respond({ userId: user.id, token: `mock|${scope}|${user.id}`, expire: Date.now() + TOKEN_LIFETIME });
        },

        register: async (mode, { companyName: company, captcha, username, password, email, phoneNumber }) => {
            const error = checkCompanyAndCaptcha({ companyName: company, captcha });
            if (error) return fail(error);
            await users.create({
                username,
                nickname: username,
                password,
                email,
                mobile: mode === 'phone' ? phoneNumber : '',
                avatar: '',
                homePath: '/dashboard',
                roleIds: [DEFAULT_ROLE_ID],
                departmentId: db.departments[0]?.id,
                positionId: [],
                status: 1
            });
            return respond(undefined, '註冊成功');
        },

        resetPassword: (mode, values) => {
            const error = checkCompanyAndCaptcha({ captcha: values.captcha });
            if (error) return fail(error);
            const user = db.users.find((item) => IDENTITY[mode](item, values));
            if (!user) return fail('找不到對應的帳號');
            user.password = values.password;
            return respond(undefined, '密碼已重設');
        },

        getUserInfo: () =>
            withUser((user) =>
                respond({
                    userId: user.id,
                    username: user.username,
                    nickname: user.nickname,
                    avatar: user.avatar,
                    homePath: user.homePath,
                    roleName: db.roles.filter((role) => user.roleIds.includes(role.id)).map((role) => role.name),
                    departmentName: db.departments.find((department) => department.id === user.departmentId)?.name ?? '',
                    // 後端尚未提供，租戶端的功能授權清單
                    ...(scope === 'tenant' && { features: TENANT_FEATURES })
                })
            ),

        logout: () => respond(undefined, '已登出'),

        verifyPassword: (password) => withUser((user) => (user.password === password ? respond() : fail('密碼錯誤'))),

        changePassword: ({ oldPassword, newPassword }) =>
            withUser((user) => {
                if (user.password !== oldPassword) return fail('舊密碼錯誤');
                user.password = newPassword;
                return respond(undefined, '密碼已更新');
            }),

        getProfile: () =>
            withUser(({ nickname, avatar, mobile, email }) => respond({ nickname, avatar, mobile, email })),

        updateProfile: (profile) =>
            withUser((user) => {
                Object.assign(user, profile);
                return respond(undefined, '個人資訊已更新');
            }),

        accessToken: () => withUser(() => respond({ token: getToken(), expiredAt: Date.now() + TOKEN_LIFETIME }))
    };
};
