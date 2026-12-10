import { Form, Formik } from 'formik';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';

import { FieldGrid } from './FormFields';
import { buildSchema, castValues, toFormValues } from './fields';

/** 欄位超過 6 個時使用兩欄版面 */
const FormDialog = ({ title, fields, row, hint, onSubmit, onClose }) => {
    const columns = fields.length > 6 ? 2 : 1;

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth={columns === 2 ? 'md' : 'xs'}>
            <Formik
                initialValues={toFormValues(fields, row)}
                validationSchema={buildSchema(fields)}
                onSubmit={(values) => onSubmit(castValues(fields, values))}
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
