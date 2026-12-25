import { Navigate, useNavigate } from 'react-router';
import { Alert, Box, Button, Grid, Paper, TextField, Typography } from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const validationSchema = Yup.object().shape({
  name: Yup.string().max(30, '角色名稱最多 30 個字元').required('角色名稱為必填'),
  code: Yup.string()
    .matches(/^[a-zA-Z0-9]{1,15}$/, '代碼僅能包含英數字，最多 15 個字元')
    .required('代碼為必填'),
  remark: Yup.string().max(200, '說明最多 200 個字元'),
});

const RoleFormScreen = ({ id, role, saved, saving, errorMessage, onSubmit }) => {
  const navigate = useNavigate();
  const isEdit = !!id;

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: role?.name ?? '',
      code: role?.code ?? '',
      remark: role?.remark ?? '',
    },
    validationSchema,
    onSubmit,
  });

  if (saved) return <Navigate to="/management/roles" replace />;

  const fieldProps = (name) => ({
    name,
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: Boolean(formik.touched[name] && formik.errors[name]),
    helperText: formik.touched[name] && formik.errors[name],
    fullWidth: true,
  });

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        {isEdit ? '編輯角色' : '新增角色'}
      </Typography>
      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }} data-testid="role-form-error">
          {errorMessage}
        </Alert>
      )}
      <Paper sx={{ p: 3 }}>
        <form noValidate onSubmit={formik.handleSubmit}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="角色名稱" required {...fieldProps('name')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="代碼" required {...fieldProps('code')} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField label="說明" multiline rows={3} {...fieldProps('remark')} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                <Button variant="contained" type="submit" disabled={saving}>
                  {isEdit ? '更新' : '新增'}
                </Button>
                <Button variant="outlined" onClick={() => navigate('/management/roles')}>
                  取消
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default RoleFormScreen;
