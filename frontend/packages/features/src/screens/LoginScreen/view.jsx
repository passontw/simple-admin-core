import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { Alert, Box, Button, Checkbox, FormControlLabel, Link as MuiLink, Typography } from '@mui/material';
import { AuthLayout, FormField } from '@sa/ui';

import { CodeField, ModeTabs } from '../../components/AuthFields';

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
                    <Form noValidate>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <FormField field={{ name: 'companyName', label: '企業名稱', required: true }} />
                            <ModeTabs value={mode} onChange={setMode} />
                            {FIELDS[mode].map((field) => (
                                <FormField key={field.name} field={field} />
                            ))}
                            <CodeField mode={mode} captcha={captcha} onSend={onSendCaptcha} />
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
                    <Button key={provider} variant="outlined" onClick={() => onNotify(`示範模式尚未串接 ${provider} 登入`)}>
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

export default LoginView;
