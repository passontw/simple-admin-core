import { useNavigate, useParams } from 'react-router';
import { Box, Button, Paper, TextField, Typography, Grid } from '@mui/material';

const EmployeeFormScreen = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        {isEdit ? '編輯員工' : '新增員工'}
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="姓名" required />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="電子郵件" type="email" required />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="電話" />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
              <Button variant="contained" type="submit">
                {isEdit ? '更新' : '新增'}
              </Button>
              <Button variant="outlined" onClick={() => navigate('/management/employees')}>
                取消
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default EmployeeFormScreen;
