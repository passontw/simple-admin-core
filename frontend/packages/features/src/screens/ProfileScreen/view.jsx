import { useEffect, useState } from 'react';
import { Form, Formik } from 'formik';
import { Box, LinearProgress } from '@mui/material';
import * as Yup from 'yup';
import { buildSchema, ConfirmDialog, designSx, DialogButton, DialogFooter, FieldGrid, panelSx, toFormValues } from '@sa/ui';

const PROFILE_FIELDS = [
    { name: 'avatar', label: '頭像', type: 'image', blankOnEdit: true },
    { name: 'nickname', label: '暱稱', required: true, blankOnEdit: true },
    { name: 'mobile', label: '手機號碼', type: 'tel', blankOnEdit: true },
    { name: 'email', label: '信箱', type: 'email', required: true, blankOnEdit: true }
];

const PASSWORD_FIELDS = [
    { name: 'oldPassword', label: '舊密碼', type: 'password', required: true },
    { name: 'newPassword', label: '新密碼', type: 'password', required: true, schema: Yup.string().min(6, '密碼至少 6 個字元').max(30, '密碼最多 30 個字元') }
];

const cardSx = [designSx, panelSx, { p: '20px', gap: '14px', m: 0 }];

const CardTitle = ({ sx, children }) => (
    <Box component="h2" sx={[{ m: 0, fontSize: 16 }, sx]}>
        {children}
    </Box>
);

const FormCard = ({ title, fields, values, onSubmit }) => (
    <Formik initialValues={toFormValues(fields, values)} validationSchema={buildSchema(fields)} onSubmit={onSubmit}>
        {({ isSubmitting }) => (
            <Box component={Form} noValidate aria-label={title} sx={cardSx}>
                <CardTitle>{title}</CardTitle>
                <FieldGrid fields={fields} />
                <DialogFooter>
                    <DialogButton type="reset">重置</DialogButton>
                    <DialogButton type="submit" variant="primary" disabled={isSubmitting}>
                        提交
                    </DialogButton>
                </DialogFooter>
            </Box>
        )}
    </Formik>
);

// 表單初始值皆為空白，未填的欄位不送出，避免覆蓋既有資料
const omitBlanks = (values) => Object.fromEntries(Object.entries(values).filter(([, value]) => value !== ''));

const submitWith =
    (action, onSuccess) =>
    (values, helpers) =>
        action({
            values: omitBlanks(values),
            onSuccess: () => onSuccess(helpers),
            onError: () => helpers.setSubmitting(false)
        });

const ProfileView = ({ profile, onLoad, onReset, onUpdate, onChangePassword, onCopyToken }) => {
    const [copying, setCopying] = useState(false);

    useEffect(() => {
        onLoad();
        return () => onReset();
    }, [onLoad, onReset]);

    if (!profile) return <LinearProgress />;

    // 欄數固定，窄螢幕不換欄（比照設計稿）
    return (
        <Box sx={{ display: 'grid', gap: '16px', alignItems: 'start', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <FormCard
                title="個人資訊設定"
                fields={PROFILE_FIELDS}
                values={profile}
                onSubmit={submitWith(onUpdate, ({ setSubmitting }) => setSubmitting(false))}
            />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
                <FormCard
                    title="修改密碼"
                    fields={PASSWORD_FIELDS}
                    onSubmit={submitWith(onChangePassword, ({ resetForm }) => resetForm())}
                />
                <Box component="section" sx={[...cardSx, { display: 'block' }]}>
                    <CardTitle sx={{ mb: '12px' }}>其他功能</CardTitle>
                    <DialogButton variant="primary" onClick={() => setCopying(true)}>
                        複製令牌
                    </DialogButton>
                </Box>
            </Box>
            {copying && (
                <ConfirmDialog
                    title="複製令牌"
                    text="令牌等同登入憑證，請勿分享給他人。"
                    confirmText="複製"
                    onConfirm={(done) => onCopyToken({ onSuccess: done, onError: done })}
                    onClose={() => setCopying(false)}
                />
            )}
        </Box>
    );
};

export default ProfileView;
