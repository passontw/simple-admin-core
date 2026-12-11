import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { Box } from '@mui/material';
import { AuthLayout } from '@sa/ui';

import { AuthOutlineLink, AuthPanel, AuthSubmitButton, AuthTextField, CodeField, ModeTabs } from '../../components/AuthFields';
import { AUTH_MODES } from '../../utils/authModes';
import { confirmPasswordOf, PASSWORD_HINT, strongPassword } from '../../utils/schemas';

const REQUIRED = '此欄位為必填';
const TARGETS = {
    phone: { name: 'phoneNumber', label: '手機號碼', type: 'tel', placeholder: '請輸入手機號碼' },
    email: { name: 'email', label: '電子信箱', type: 'email', placeholder: '請輸入電子信箱' }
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
                    <Box component={Form} noValidate sx={{ display: 'contents' }}>
                        <AuthPanel>
                            <AuthTextField key={target.name} {...target} />
                        </AuthPanel>
                        <CodeField mode={mode} captcha={captcha} onSend={onSendCaptcha} />
                        <AuthTextField name="password" label="新密碼" type="password" placeholder={PASSWORD_HINT} />
                        <AuthTextField name="confirmPassword" label="確認密碼" type="password" placeholder="請再次輸入密碼" />
                        <AuthSubmitButton disabled={isSubmitting}>重設密碼</AuthSubmitButton>
                        <AuthOutlineLink to="/login">返回登入</AuthOutlineLink>
                    </Box>
                )}
            </Formik>
        </AuthLayout>
    );
};

export default ForgotPasswordView;
