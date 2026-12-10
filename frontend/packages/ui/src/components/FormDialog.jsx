import { Form, Formik } from 'formik';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';

import { FieldGrid } from './FormFields';
import { buildSchema, castValues, toFormValues } from './fields';

/**
 * 欄位超過 6 個時使用兩欄版面。
 * onSubmit(values, { onError })：成功由呼叫端關閉對話框，失敗呼叫 onError 恢復按鈕。
 */
const FormDialog = ({ title, fields, row, hint, onSubmit, onClose }) => {
    const columns = fields.length > 6 ? 2 : 1;

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth={columns === 2 ? 'md' : 'xs'}>
            <Formik
                initialValues={toFormValues(fields, row)}
                validationSchema={buildSchema(fields)}
                onSubmit={(values, { setSubmitting }) => onSubmit(castValues(fields, values), { onError: () => setSubmitting(false) })}
            >
                {({ isSubmitting }) => (
                    <Form noValidate>
                        <DialogTitle variant="h3">{title}</DialogTitle>
                        <DialogContent dividers>
                            <FieldGrid fields={fields} columns={columns} />
                            {hint && (
                                <Typography variant="caption" component="p" sx={{ mt: 2 }}>
                                    {hint}
                                </Typography>
                            )}
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={onClose}>取消</Button>
                            <Button type="submit" variant="contained" disabled={isSubmitting}>
                                確認
                            </Button>
                        </DialogActions>
                    </Form>
                )}
            </Formik>
        </Dialog>
    );
};

export default FormDialog;
