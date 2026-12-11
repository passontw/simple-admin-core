import { Form, Formik } from 'formik';
import { Box } from '@mui/material';

import DesignDialog, { DialogButton, DialogFooter } from './DesignDialog';
import { FieldGrid } from './FormFields';
import { buildSchema, castValues, toFormValues } from './fields';

/**
 * 欄位超過 6 個時使用兩欄版面。
 * onSubmit(values, { onError })：成功由呼叫端關閉對話框，失敗呼叫 onError 恢復按鈕。
 */
const FormDialog = ({ title, fields, row, hint, onSubmit, onClose }) => {
    const columns = fields.length > 6 ? 2 : 1;

    return (
        <DesignDialog title={title} width={columns === 2 ? 720 : 480} onClose={onClose}>
            <Formik
                initialValues={toFormValues(fields, row)}
                validationSchema={buildSchema(fields)}
                onSubmit={(values, { setSubmitting }) => onSubmit(castValues(fields, values), { onError: () => setSubmitting(false) })}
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
