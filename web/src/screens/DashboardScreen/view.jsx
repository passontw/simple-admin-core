import { Grid, Paper, Typography } from "@mui/material";
import { gridSpacing } from "constants";

const DashboardScreen = ({ employeeTotal, roleTotal }) => {
  return (
    <Grid container spacing={gridSpacing}>
      <Grid size={12}>
        <Typography variant="h4">儀表板</Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="subtitle2" color="text.secondary">員工總數</Typography>
          <Typography variant="h3" data-testid="dashboard-employee-total">{employeeTotal}</Typography>
        </Paper>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="subtitle2" color="text.secondary">角色總數</Typography>
          <Typography variant="h3" data-testid="dashboard-role-total">{roleTotal}</Typography>
        </Paper>
      </Grid>
    </Grid>
  );
};

export default DashboardScreen;
