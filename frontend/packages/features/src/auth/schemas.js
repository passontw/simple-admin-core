import * as Yup from 'yup';

export const strongPassword = Yup.string()
    .min(8, '密碼至少 8 個字元')
    .max(30, '密碼最多 30 個字元')
    .matches(/[A-Za-z]/, '需包含字母')
    .matches(/\d/, '需包含數字')
    .matches(/[^A-Za-z0-9]/, '需包含符號');

export const confirmPasswordOf = (name) => Yup.string().oneOf([Yup.ref(name)], '兩次輸入的密碼不一致');

export const PASSWORD_HINT = '使用 8 個以上字元，混合字母、數字與符號';
