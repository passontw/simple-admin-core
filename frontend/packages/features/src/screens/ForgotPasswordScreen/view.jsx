import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { Box, Button } from '@mui/material';
import { AuthLayout, FormField } from '@sa/ui';

import { CodeField, ModeTabs } from '../../components/AuthFields';
import { AUTH_MODES } from '../../utils/authModes';
import { confirmPasswordOf, PASSWORD_HINT, strongPassword } from '../../utils/schemas';

const REQUIRED = '此欄位為必填';
const TARGETS = {
    phone: { name: 'phoneNumber', label: '手機號碼', type: 'tel', required: true },
    email: { name: 'email', label: '電子信箱', type: 'email', required: true }
};

const ForgotPasswordView = ({ captcha, onLoadHints, onResetPassword, onSendCaptcha }) => {
    const navigate = useNavigate();
    const [mode, setMode] = useState('phone');
    const target = TARGETS[mode];

    useEffect(() => {
        onLoadHints();
    }, [onLoadHints]);

    const submit = (values, { setSubmitting }) =>
        onResetPassword({ mode, values, onSuccess: () => navigate('/login'), onError: () => setSubmitting(false) });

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
                            <CodeField mode={mode} captcha={captcha} onSend={onSendCaptcha} />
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

export default ForgotPasswordView;
