import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { Box } from '@mui/material';
import { AuthLayout } from '@sa/ui';
import {
    AuthFooterLink,
    AuthPanel,
    AuthSubmitButton,
    AuthTextField,
    CodeField,
    confirmPasswordOf,
    ModeTabs,
    PASSWORD_HINT,
    strongPassword
} from '@sa/features';

const REQUIRED = '此欄位為必填';

const FIELDS = {
    companyName: { name: 'companyName', label: '企業名稱', placeholder: '請輸入企業名稱' },
    phoneNumber: { name: 'phoneNumber', label: '手機號碼', type: 'tel', placeholder: '請輸入手機號碼' },
    username: { name: 'username', label: '使用者名稱', placeholder: '請輸入使用者名稱' },
    email: { name: 'email', label: '電子信箱', type: 'email', placeholder: '請輸入電子信箱' },
    password: { name: 'password', label: '密碼', type: 'password', placeholder: PASSWORD_HINT },
    confirmPassword: { name: 'confirmPassword', label: '確認密碼', type: 'password', placeholder: '請再次輸入密碼' }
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

const RegisterView = ({ captcha, onLoadHints, onSignUp, onSendCaptcha }) => {
    const navigate = useNavigate();
    const [mode, setMode] = useState('account');

    useEffect(() => {
        onLoadHints();
    }, [onLoadHints]);

    const submit = (values, { setSubmitting }) =>
        onSignUp({ mode, values, onSuccess: () => navigate('/login'), onError: () => setSubmitting(false) });

    return (
        <AuthLayout title="建立帳號" subtitle="加入企業工作空間">
            <Formik
                initialValues={{ companyName: '', phoneNumber: '', username: '', email: '', password: '', confirmPassword: '', captcha: '' }}
                validationSchema={schema(mode)}
                onSubmit={submit}
            >
                {({ isSubmitting }) => (
                    <Box component={Form} noValidate sx={{ display: 'contents' }}>
                        <AuthTextField {...FIELDS.companyName} />
                        <ModeTabs value={mode} onChange={setMode} />
                        {mode === 'phone' && (
                            <AuthPanel>
                                <AuthTextField {...FIELDS.phoneNumber} />
                            </AuthPanel>
                        )}
                        {['username', 'email', 'password', 'confirmPassword'].map((name) => (
                            <AuthTextField key={name} {...FIELDS[name]} />
                        ))}
                        <AuthPanel>
                            <CodeField mode={mode} captcha={captcha} onSend={onSendCaptcha} />
                        </AuthPanel>
                        <AuthSubmitButton disabled={isSubmitting}>註冊</AuthSubmitButton>
                    </Box>
                )}
            </Formik>
            <AuthFooterLink prompt="已經有帳號了？" to="/login">
                去登入
            </AuthFooterLink>
        </AuthLayout>
    );
};

export default RegisterView;
