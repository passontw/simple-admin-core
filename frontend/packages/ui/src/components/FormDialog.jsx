import { Form, Formik } from 'formik';
import { Box } from '@mui/material';

import DesignDialog, { DialogButton, DialogFooter } from './DesignDialog';
import { FieldGrid } from './FormFields';
import { buildSchema, castValues, omitUntouchedBlanks, toFormValues } from './fields';

/**
 * 欄位超過 6 個時使用兩欄版面。row 為編輯中的資料，fromForm(values, row) 轉換表單值。
 * onSubmit(values, { onError })：成功由呼叫端關閉對話框，失敗呼叫 onError 恢復按鈕。
 */
const FormDialog = ({ title, fields, row, fromForm, hint, onSubmit, onClose }) => {
    const columns = fields.length > 6 ? 2 : 1;
    const initialValues = toFormValues(fields, row);

    const submit = (formValues, { setSubmitting }) => {
        const values = fromForm(castValues(fields, formValues), row);
        onSubmit(row ? omitUntouchedBlanks(values, initialValues, formValues) : values, { onError: () => setSubmitting(false) });
    };

    return (
        <DesignDialog title={title} width={columns === 2 ? 720 : 480} onClose={onClose}>
            <Formik
                initialValues={initialValues}
                validationSchema={buildSchema(fields, row)}
                onSubmit={submit}
            >
                {({ isSubmitting }) => (
                    <Box component={Form} noValidate sx={{ display: 'contents' }}>
                        <FieldGrid fields={fields} columns={columns} />
                        {hint && (
                            <Box component="p" sx={{ m: 0, fontSize: 13, color: 'var(--ui-sub)' }}>
                                {hint}
                            </Box>
                        )}
                        <DialogFooter>
                            <DialogButton onClick={onClose}>取消</DialogButton>
                            <DialogButton type="submit" variant="primary" disabled={isSubmitting}>
                                確認
                            </DialogButton>
                        </DialogFooter>
                    </Box>
                )}
            </Formik>
        </DesignDialog>
    );
};

export default FormDialog;
