import { useState, useRef } from 'react';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { Alert, Box } from '@mui/material';
import { AuthLayout } from '@sa/ui';

import {
    AuthFooterLink,
    AuthOutlineButton,
    AuthPanel,
    AuthSubmitButton,
    AuthTextField,
    AuthTextLink,
    CodeField
} from '../../components/AuthFields';

const REQUIRED = '此欄位為必填';
const FIELDS = [
    { name: 'username', label: '帳號', placeholder: '請輸入帳號' },
    { name: 'password', label: '密碼', type: 'password', placeholder: '請輸入密碼' }
];
const REMEMBERED = ['username'];
const EMPTY = { username: '', password: '', captcha: '' };

const CaptchaButton = ({ imgPath, loading, onClick }) => (
    <AuthOutlineButton
        onClick={onClick}
        disabled={loading}
        sx={{ width: 132, p: 0, overflow: 'hidden', borderStyle: imgPath ? 'solid' : 'dashed' }}
    >
        {imgPath ? (
            <Box component="img" src={imgPath} alt="驗證碼" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
            loading ? '載入中...' : '圖形驗證碼'
        )}
    </AuthOutlineButton>
);

const LoginView = ({
    pending,
    error,
    rememberedAccount,
    onRemember,
    onSignIn,
    onGetCaptcha,
    onNotify
}) => {
    const [captchaImg, setCaptchaImg] = useState('');
    const [captchaId, setCaptchaId] = useState('');
    const [captchaLoading, setCaptchaLoading] = useState(false);
    const [remembered] = useState(rememberedAccount);

    const loadCaptcha = async () => {
        setCaptchaLoading(true);
        try {
            const res = await onGetCaptcha();
            const data = res?.data ?? res;
            setCaptchaImg(data?.imgPath ?? '');
            setCaptchaId(data?.captchaId ?? '');
        } catch {
            onNotify('載入驗證碼失敗，請稍後再試');
        } finally {
            setCaptchaLoading(false);
        }
    };

    const initRef = useRef(false);
    if (!initRef.current) { initRef.current = true; loadCaptcha(); }

    const prevError = useRef(error);
    if (prevError.current !== error) {
        prevError.current = error;
        if (error) loadCaptcha();
    }

    const submit = ({ remember, ...values }) => {
        onRemember(remember ? Object.fromEntries(REMEMBERED.map((key) => [key, values[key]])) : null);
        onSignIn({ ...values, captchaId });
    };

    return (
        <AuthLayout documentTitle="後台登入" title="歡迎回來" subtitle="輸入帳號資訊，登入您的工作空間">
            <Formik
                initialValues={{ ...EMPTY, ...remembered, remember: Boolean(remembered) }}
                validationSchema={Yup.object({
                    username: Yup.string().required(REQUIRED),
                    password: Yup.string().min(6, '密碼至少 6 個字元').required(REQUIRED),
                    captcha: Yup.string().required(REQUIRED)
                })}
                onSubmit={submit}
            >
                {({ values, handleChange }) => (
                    <Box component={Form} noValidate sx={{ display: 'contents' }}>
                        <AuthPanel>
                            {FIELDS.map((field) => (
                                <AuthTextField key={field.name} {...field} />
                            ))}
                            <CodeField
                                mode="account"
                                captchaAction={
                                    <CaptchaButton
                                        imgPath={captchaImg}
                                        loading={captchaLoading}
                                        onClick={loadCaptcha}
                                    />
                                }
                            />
                        </AuthPanel>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14 }}>
                            <Box component="label" sx={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: 44 }}>
                                <Box
                                    component="input"
                                    type="checkbox"
                                    name="remember"
                                    checked={values.remember}
                                    onChange={handleChange}
                                    sx={{ width: 18, height: 18 }}
                                />
                                記住帳號
                            </Box>
                            <AuthTextLink to="/forgot-password" sx={{ p: '12px 0' }}>
                                忘記密碼？
                            </AuthTextLink>
                        </Box>
                        {error && <Alert severity="error">{error}</Alert>}
                        <AuthSubmitButton disabled={pending}>登入</AuthSubmitButton>
                    </Box>
                )}
            </Formik>
            <AuthFooterLink prompt="還沒有帳號？" to="/register">
                建立帳號
            </AuthFooterLink>
        </AuthLayout>
    );
};

export default LoginView;
