import { fail, respond } from './response';
import { MOCK_CAPTCHA } from './seed';

const TOKEN_LIFETIME = 24 * 60 * 60 * 1000;
const DEFAULT_ROLE_ID = 2;

const IDENTITY = {
    account: (user, values) => user.username === values.username && user.password === values.password,
    phone: (user, values) => user.mobile === values.phoneNumber,
    email: (user, values) => user.email === values.email
};

export const createAuthApi = ({ scope, db, users, getToken }) => {
    const sentMessage = `驗證碼已送出（示範固定值 ${MOCK_CAPTCHA}）`;

    const currentUser = () => {
        const [, tokenScope, userId] = (getToken() ?? '').split('|');
        return tokenScope === scope ? db.users.find((user) => user.id === userId) : undefined;
    };

    const withUser = (task) => {
        const user = currentUser();
        return user ? task(user) : fail('登入已失效，請重新登入', 401);
    };

    const checkCaptcha = (values) => {
        if (values.captcha !== MOCK_CAPTCHA) return '驗證碼錯誤';
        return null;
    };

    return {
        getCaptcha: () => respond({ captchaId: 'mock-captcha-id-0001', imgPath: '' }),
        getSmsCaptcha: () => respond(undefined, sentMessage),
        getEmailCaptcha: () => respond(undefined, sentMessage),

        login: (values) => {
            const error = checkCaptcha(values);
            if (error) return fail(error);
            const user = db.users.find((item) => IDENTITY.account(item, values));
            if (!user) return fail('帳號或密碼錯誤');
            if (user.status !== 1) return fail('帳號已停用');
            return respond({ userId: user.id, token: `mock|${scope}|${user.id}`, expire: Date.now() + TOKEN_LIFETIME });
        },

        register: async (mode, { captcha, username, password, email, phoneNumber }) => {
            const error = checkCaptcha({ captcha });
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
                positionId: [],
                status: 1
            });
            return respond(undefined, '註冊成功');
        },

        resetPassword: (mode, values) => {
            const error = checkCaptcha({ captcha: values.captcha });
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
                    features: user.features ?? [],
                    roleName: db.roles.filter((role) => user.roleIds.includes(role.id)).map((role) => role.name)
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
