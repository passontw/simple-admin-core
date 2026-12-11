import { useEffect, useMemo, useState } from 'react';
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
    CodeField,
    ModeTabs
} from '../../components/AuthFields';

const REQUIRED = '此欄位為必填';
const FIELDS = {
    account: [
        { name: 'username', label: '使用者名稱', placeholder: '請輸入使用者名稱' },
        { name: 'password', label: '密碼', type: 'password', placeholder: '請輸入密碼' }
    ],
    phone: [{ name: 'phoneNumber', label: '手機號碼', type: 'tel', placeholder: '請輸入手機號碼' }],
    email: [{ name: 'email', label: '電子信箱', type: 'email', placeholder: '請輸入電子信箱' }]
};
const REMEMBERED = ['companyName', 'username', 'phoneNumber', 'email'];

const SCHEMAS = {
    account: { username: Yup.string().required(REQUIRED), password: Yup.string().min(6, '密碼至少 6 個字元').required(REQUIRED) },
    phone: { phoneNumber: Yup.string().matches(/^\d{8,18}$/, '請輸入 8 到 18 位數字').required(REQUIRED) },
    email: { email: Yup.string().email('電子信箱格式不正確').required(REQUIRED) }
};

const EMPTY = { companyName: '', username: '', password: '', phoneNumber: '', email: '', captcha: '' };

const LoginView = ({
    pending,
    error,
    captcha,
    credentials,
    rememberedAccount,
    onLoadHints,
    onRemember,
    onSignIn,
    onSendCaptcha,
    onNotify,
    allowRegister = false
}) => {
    const [mode, setMode] = useState('account');

    useEffect(() => {
        onLoadHints();
    }, [onLoadHints]);

    // 僅取進入頁面時的記住帳號，避免送出後覆蓋輸入中的值
    const [remembered] = useState(rememberedAccount);
    // 開發模式預先填入固定帳密，記住的帳號優先
    const initialValues = useMemo(
        () => ({ ...EMPTY, ...credentials, ...remembered, remember: Boolean(remembered) }),
        [credentials, remembered]
    );

    const submit = ({ remember, ...values }) => {
        onRemember(remember ? Object.fromEntries(REMEMBERED.map((key) => [key, values[key]])) : null);
        onSignIn(mode, values);
    };

    return (
        <AuthLayout title="歡迎回來" subtitle="輸入企業名稱與帳號資訊，登入您的工作空間">
            <Formik
                enableReinitialize
                initialValues={initialValues}
                validationSchema={Yup.object({ companyName: Yup.string().required(REQUIRED), captcha: Yup.string().required(REQUIRED), ...SCHEMAS[mode] })}
                onSubmit={submit}
            >
                {({ values, handleChange }) => (
                    <Box component={Form} noValidate sx={{ display: 'contents' }}>
                        <AuthTextField name="companyName" label="企業名稱" placeholder="請輸入企業名稱" />
                        <ModeTabs value={mode} onChange={setMode} />
                        <AuthPanel>
                            {FIELDS[mode].map((field) => (
                                <AuthTextField key={field.name} {...field} />
                            ))}
                            <CodeField mode={mode} captcha={captcha} onSend={onSendCaptcha} />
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
            <Box sx={{ textAlign: 'center', fontSize: 13, color: 'var(--auth-sub)' }}>其他登入方式</Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
                {['GitHub', 'Google'].map((provider) => (
                    <AuthOutlineButton key={provider} onClick={() => onNotify(`示範模式尚未串接 ${provider} 登入`)}>
                        {provider}
                    </AuthOutlineButton>
                ))}
            </Box>
            {allowRegister && (
                <AuthFooterLink prompt="還沒有帳號？" to="/register">
                    建立帳號
                </AuthFooterLink>
            )}
        </AuthLayout>
    );
};

export default LoginView;
