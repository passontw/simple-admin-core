import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Form, Formik } from 'formik';
import { Box, Button, LinearProgress, Stack } from '@mui/material';
import * as Yup from 'yup';
import { refreshUser, useApi } from '@sa/core';
import { buildSchema, ConfirmDialog, FieldGrid, MainCard, toFormValues, useAsyncData, useNotify } from '@sa/ui';

const PROFILE_FIELDS = [
    { name: 'avatar', label: '頭像', type: 'image' },
    { name: 'nickname', label: '暱稱', required: true },
    { name: 'mobile', label: '手機號碼', type: 'tel' },
    { name: 'email', label: '信箱', type: 'email', required: true }
];

const PASSWORD_FIELDS = [
    { name: 'oldPassword', label: '舊密碼', type: 'password', required: true },
    { name: 'newPassword', label: '新密碼', type: 'password', required: true, schema: Yup.string().min(6, '密碼至少 6 個字元').max(30, '密碼最多 30 個字元') }
];

const FormCard = ({ title, fields, values, onSubmit }) => (
    <MainCard title={title}>
        <Formik initialValues={toFormValues(fields, values)} validationSchema={buildSchema(fields)} onSubmit={onSubmit}>
            {({ isSubmitting, resetForm }) => (
                <Form noValidate aria-label={title}>
                    <FieldGrid fields={fields} />
                    <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end', mt: 2 }}>
                        <Button variant="outlined" onClick={() => resetForm()}>
                            重置
                        </Button>
                        <Button type="submit" variant="contained" disabled={isSubmitting}>
                            提交
                        </Button>
                    </Stack>
                </Form>
            )}
        </Formik>
    </MainCard>
);

const ProfilePage = () => {
    const api = useApi();
    const dispatch = useDispatch();
    const notify = useNotify();
    const [copying, setCopying] = useState(false);
    const load = useCallback(async () => (await api.auth.getProfile()).data, [api]);
    const { data: profile } = useAsyncData(load, null, notify.error);

    const run = async (task, success) => {
        try {
            await task();
            notify.success(success);
            return true;
        } catch (error) {
            notify.error(error);
            return false;
        }
    };

    const copyToken = () =>
        run(async () => {
            const { data } = await api.auth.accessToken();
            await navigator.clipboard.writeText(data.token);
        }, '令牌已複製');

    if (!profile) return <LinearProgress />;

    return (
        <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' } }}>
            <FormCard
                title="個人資訊設定"
                fields={PROFILE_FIELDS}
                values={profile}
                onSubmit={async (values, { resetForm }) => {
                    const saved = await run(() => api.auth.updateProfile(values), '個人資訊已更新');
                    if (!saved) return;
                    resetForm({ values });
                    dispatch(refreshUser());
                }}
            />
            <Stack spacing={2}>
                <FormCard
                    title="修改密碼"
                    fields={PASSWORD_FIELDS}
                    onSubmit={async (values, { resetForm }) => {
                        if (await run(() => api.auth.changePassword(values), '密碼已更新')) resetForm();
                    }}
                />
                <MainCard title="其他功能">
                    <Button variant="contained" onClick={() => setCopying(true)}>
                        複製令牌
                    </Button>
                </MainCard>
            </Stack>
            {copying && (
                <ConfirmDialog
                    title="複製令牌"
                    text="令牌等同登入憑證，請勿分享給他人。"
                    confirmText="複製"
                    onConfirm={copyToken}
                    onClose={() => setCopying(false)}
                />
            )}
        </Box>
    );
};

export default ProfilePage;
