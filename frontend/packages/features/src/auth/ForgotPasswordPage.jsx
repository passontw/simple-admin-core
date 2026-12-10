import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { Box, Button } from '@mui/material';
import { useApi } from '@sa/core';
import { AuthLayout, FormField, useNotify } from '@sa/ui';

import { CodeField, ModeTabs } from './AuthFields';
import { AUTH_MODES } from './modes';
import { confirmPasswordOf, PASSWORD_HINT, strongPassword } from './schemas';

const REQUIRED = '此欄位為必填';
const TARGETS = {
    phone: { name: 'phoneNumber', label: '手機號碼', type: 'tel', required: true },
    email: { name: 'email', label: '電子信箱', type: 'email', required: true }
};

const ForgotPasswordPage = () => {
    const api = useApi();
    const notify = useNotify();
    const navigate = useNavigate();
    const [mode, setMode] = useState('phone');
    const target = TARGETS[mode];

    const submit = async (values) => {
        try {
            await api.auth.resetPassword(mode, values);
            notify.success('密碼已重設，請重新登入');
            navigate('/login');
        } catch (error) {
            notify.error(error);
        }
    };

    return (
        <AuthLayout title="忘記密碼" subtitle="選擇一種方式重設密碼">
            <ModeTabs modes={AUTH_MODES.filter((item) => item.value !== 'account')} value={mode} onChange={setMode} />
            <Formik
                initialValues={{ phoneNumber: '', email: '', captcha: '', password: '', confirmPassword: '' }}
                validationSchema={Yup.object({
                    [target.name]: (mode === 'email' ? Yup.string().email('電子信箱格式不正確') : Yup.string()).required(REQUIRED),
                    captcha: Yup.string().required(REQUIRED),
                    password: strongPassword.required(REQUIRED),
                    confirmPassword: confirmPasswordOf('password').required(REQUIRED)
                })}
                onSubmit={submit}
            >
                {({ isSubmitting }) => (
                    <Form noValidate>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <FormField key={target.name} field={target} />
                            <CodeField mode={mode} />
                            <FormField
                                field={{ name: 'password', label: '新密碼', type: 'password', required: true, helperText: PASSWORD_HINT }}
                            />
                            <FormField field={{ name: 'confirmPassword', label: '確認密碼', type: 'password', required: true }} />
                            <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                                重設密碼
                            </Button>
                            <Button component={Link} to="/login" variant="outlined">
                                返回登入
                            </Button>
                        </Box>
                    </Form>
                )}
            </Formik>
        </AuthLayout>
    );
};

export default ForgotPasswordPage;
