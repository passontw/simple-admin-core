import { Navigate, useNavigate } from 'react-router';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Grid,
  ListItemText,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const buildSchema = (isEdit) =>
  Yup.object().shape({
    username: Yup.string()
      .matches(/^[a-zA-Z0-9]{1,20}$/, '帳號僅能包含英數字，最多 20 個字元')
      .required('帳號為必填'),
    nickname: Yup.string().max(40, '姓名最多 40 個字元').required('姓名為必填'),
    email: Yup.string().email('電子郵件格式不正確').max(80, '電子郵件最多 80 個字元').required('電子郵件為必填'),
    mobile: Yup.string().matches(/^\d*$/, '電話僅能包含數字').max(18, '電話最多 18 個字元'),
    password: isEdit
      ? Yup.string().test('optional-min', '密碼至少 6 個字元', (value) => !value || value.length >= 6)
      : Yup.string().min(6, '密碼至少 6 個字元').required('密碼為必填'),
    roleIds: Yup.array(),
  });

const EmployeeFormScreen = ({ id, employee, roleOptions, saved, saving, errorMessage, onSubmit }) => {
  const navigate = useNavigate();
  const isEdit = !!id;

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      username: employee?.username ?? '',
      nickname: employee?.nickname ?? '',
      email: employee?.email ?? '',
      mobile: employee?.mobile ?? '',
      password: '',
      roleIds: employee?.roleIds ?? [],
    },
    validationSchema: buildSchema(isEdit),
    onSubmit,
  });

  if (saved) return <Navigate to="/management/employees" replace />;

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
        {isEdit ? '編輯員工' : '新增員工'}
      </Typography>
      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }} data-testid="employee-form-error">
          {errorMessage}
        </Alert>
      )}
      <Paper sx={{ p: 3 }}>
        <form noValidate onSubmit={formik.handleSubmit}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="帳號" required disabled={isEdit} {...fieldProps('username')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="密碼"
                type="password"
                required={!isEdit}
                autoComplete="new-password"
                {...fieldProps('password')}
                helperText={(formik.touched.password && formik.errors.password) || (isEdit ? '留空表示不變更密碼' : '')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="姓名" required {...fieldProps('nickname')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="電子郵件" type="email" required {...fieldProps('email')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField label="電話" {...fieldProps('mobile')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                label="角色"
                {...fieldProps('roleIds')}
                slotProps={{
                  select: {
                    multiple: true,
                    renderValue: (selected) =>
                      selected.map((roleId) => roleOptions.find((role) => role.id === roleId)?.name ?? roleId).join('、'),
                  },
                }}
              >
                {roleOptions.map((role) => (
                  <MenuItem key={role.id} value={role.id}>
                    <Checkbox checked={formik.values.roleIds.includes(role.id)} />
                    <ListItemText primary={role.name} />
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                <Button variant="contained" type="submit" disabled={saving}>
                  {isEdit ? '更新' : '新增'}
                </Button>
                <Button variant="outlined" onClick={() => navigate('/management/employees')}>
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

export default EmployeeFormScreen;
