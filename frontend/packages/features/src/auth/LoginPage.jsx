import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { Alert, Box, Button, Checkbox, FormControlLabel, Link as MuiLink, Typography } from '@mui/material';
import { DEV_CREDENTIALS, loginRequest, useScope } from '@sa/core';
import { AuthLayout, FormField, useNotify } from '@sa/ui';

import { CodeField, ModeTabs } from './AuthFields';
import { rememberKey } from './remember';

const REQUIRED = '此欄位為必填';
const FIELDS = {
    account: [
        { name: 'username', label: '使用者名稱', required: true },
        { name: 'password', label: '密碼', type: 'password', required: true }
    ],
    phone: [{ name: 'phoneNumber', label: '手機號碼', type: 'tel', required: true }],
    email: [{ name: 'email', label: '電子信箱', type: 'email', required: true }]
};
const REMEMBERED = ['companyName', 'username', 'phoneNumber', 'email'];

const SCHEMAS = {
    account: { username: Yup.string().required(REQUIRED), password: Yup.string().min(6, '密碼至少 6 個字元').required(REQUIRED) },
    phone: { phoneNumber: Yup.string().matches(/^\d{8,18}$/, '請輸入 8 到 18 位數字').required(REQUIRED) },
    email: { email: Yup.string().email('電子信箱格式不正確').required(REQUIRED) }
};

/** 開發模式預先填入固定帳密，記住的帳號優先 */
const initialValues = (scope) => {
    const empty = { companyName: '', username: '', password: '', phoneNumber: '', email: '', captcha: '' };
    const dev = import.meta.env.DEV ? DEV_CREDENTIALS[scope] : {};
    const remembered = JSON.parse(localStorage.getItem(rememberKey(scope)) ?? 'null');
    return { ...empty, ...dev, ...remembered, remember: Boolean(remembered) };
};

const LoginPage = ({ allowRegister = false }) => {
    const dispatch = useDispatch();
    const scope = useScope();
    const notify = useNotify();
    const { pending, error } = useSelector((state) => state.auth);
    const [mode, setMode] = useState('account');

    const submit = ({ remember, ...values }) => {
        if (remember) {
            const remembered = Object.fromEntries(REMEMBERED.map((key) => [key, values[key]]));
            localStorage.setItem(rememberKey(scope), JSON.stringify(remembered));
        } else {
            localStorage.removeItem(rememberKey(scope));
        }
        dispatch(loginRequest(mode, values));
    };

    return (
        <AuthLayout title="歡迎回來" subtitle="輸入企業名稱與帳號資訊，登入您的工作空間">
            <Formik
                initialValues={initialValues(scope)}
                validationSchema={Yup.object({ companyName: Yup.string().required(REQUIRED), captcha: Yup.string().required(REQUIRED), ...SCHEMAS[mode] })}
                onSubmit={submit}
            >
                {({ values, handleChange }) => (
                    <Form noValidate>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <FormField field={{ name: 'companyName', label: '企業名稱', required: true }} />
                            <ModeTabs value={mode} onChange={setMode} />
                            {FIELDS[mode].map((field) => (
                                <FormField key={field.name} field={field} />
                            ))}
                            <CodeField mode={mode} />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <FormControlLabel
                                    label="記住帳號"
                                    control={<Checkbox name="remember" checked={values.remember} onChange={handleChange} />}
                                />
                                <MuiLink component={Link} to="/forgot-password" variant="body1">
                                    忘記密碼？
                                </MuiLink>
                            </Box>
                            {error && <Alert severity="error">{error}</Alert>}
                            <Button type="submit" variant="contained" size="large" disabled={pending}>
                                登入
                            </Button>
                        </Box>
                    </Form>
                )}
            </Formik>
            <Typography variant="caption" align="center">
                其他登入方式
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
                {['GitHub', 'Google'].map((provider) => (
                    <Button key={provider} variant="outlined" onClick={() => notify.info(`示範模式尚未串接 ${provider} 登入`)}>
                        {provider}
                    </Button>
                ))}
            </Box>
            {allowRegister && (
                <Typography variant="body1" align="center">
                    還沒有帳號？
                    <MuiLink component={Link} to="/register">
                        建立帳號
                    </MuiLink>
                </Typography>
            )}
        </AuthLayout>
    );
};

export default LoginPage;
