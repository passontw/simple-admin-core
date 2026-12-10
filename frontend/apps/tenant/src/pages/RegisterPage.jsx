import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { Box, Button, Link as MuiLink, Typography } from '@mui/material';
import { useApi } from '@sa/core';
import { AuthLayout, FormField, useNotify } from '@sa/ui';
import { CodeField, confirmPasswordOf, ModeTabs, PASSWORD_HINT, strongPassword } from '@sa/features';

const REQUIRED = '此欄位為必填';

const FIELDS = {
    companyName: { name: 'companyName', label: '企業名稱', required: true },
    phoneNumber: { name: 'phoneNumber', label: '手機號碼', type: 'tel', required: true },
    username: { name: 'username', label: '使用者名稱', required: true },
    email: { name: 'email', label: '電子信箱', type: 'email', required: true },
    password: { name: 'password', label: '密碼', type: 'password', required: true, helperText: PASSWORD_HINT },
    confirmPassword: { name: 'confirmPassword', label: '確認密碼', type: 'password', required: true }
};

const schema = (mode) =>
    Yup.object({
        companyName: Yup.string().required(REQUIRED),
        ...(mode === 'phone' && { phoneNumber: Yup.string().matches(/^\d{8,18}$/, '請輸入 8 到 18 位數字').required(REQUIRED) }),
        username: Yup.string()
            .matches(/^[A-Za-z0-9]+$/, '只能使用英文字母與數字')
            .max(20, '最多 20 個字元')
            .required(REQUIRED),
        email: Yup.string().email('電子信箱格式不正確').required(REQUIRED),
        password: strongPassword.required(REQUIRED),
        confirmPassword: confirmPasswordOf('password').required(REQUIRED),
        captcha: Yup.string().required(REQUIRED)
    });

const RegisterPage = () => {
    const api = useApi();
    const notify = useNotify();
    const navigate = useNavigate();
    const [mode, setMode] = useState('account');

    const submit = async (values) => {
        try {
            await api.auth.register(mode, values);
            notify.success('註冊成功，請登入');
            navigate('/login');
        } catch (error) {
            notify.error(error);
        }
    };

    return (
        <AuthLayout title="建立帳號" subtitle="加入企業工作空間">
            <Formik
                initialValues={{ companyName: '', phoneNumber: '', username: '', email: '', password: '', confirmPassword: '', captcha: '' }}
                validationSchema={schema(mode)}
                onSubmit={submit}
            >
                {({ isSubmitting }) => (
                    <Form noValidate>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <FormField field={FIELDS.companyName} />
                            <ModeTabs value={mode} onChange={setMode} />
                            {mode === 'phone' && <FormField field={FIELDS.phoneNumber} />}
                            {['username', 'email', 'password', 'confirmPassword'].map((name) => (
                                <FormField key={name} field={FIELDS[name]} />
                            ))}
                            <CodeField mode={mode} />
                            <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                                註冊
                            </Button>
                        </Box>
                    </Form>
                )}
            </Formik>
            <Typography variant="body1" align="center">
                已經有帳號了？
                <MuiLink component={Link} to="/login">
                    去登入
                </MuiLink>
            </Typography>
        </AuthLayout>
    );
};

export default RegisterPage;
