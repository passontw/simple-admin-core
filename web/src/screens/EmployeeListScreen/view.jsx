import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Alert,
  Box,
  Button,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ConfirmDialog from 'components/ConfirmDialog';
import { statusLabel } from 'utils/status';

const EmployeeListScreen = ({ employees, total, roleOptions, query, errorMessage, onQueryChange, onDelete }) => {
  const navigate = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState(null);

  const roleNames = (roleIds) =>
    (roleIds ?? [])
      .map((roleId) => roleOptions.find((role) => role.id === roleId)?.name)
      .filter(Boolean)
      .join('、');

  const handleConfirmDelete = () => {
    onDelete(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">員工管理</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/management/employees/new')}
        >
          新增員工
        </Button>
      </Box>
      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }} data-testid="employee-list-error">
          {errorMessage}
        </Alert>
      )}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>姓名</TableCell>
              <TableCell>電子郵件</TableCell>
              <TableCell>角色</TableCell>
              <TableCell>狀態</TableCell>
              <TableCell>操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {employees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Typography color="text.secondary">尚無資料</Typography>
                </TableCell>
              </TableRow>
            ) : (
              employees.map((employee) => (
                <TableRow key={employee.id} data-testid="employee-row">
                  <TableCell>{employee.nickname || employee.username}</TableCell>
                  <TableCell>{employee.email}</TableCell>
                  <TableCell>{roleNames(employee.roleIds)}</TableCell>
                  <TableCell>{statusLabel(employee.status)}</TableCell>
                  <TableCell>
                    <IconButton
                      aria-label={`編輯 ${employee.username}`}
                      onClick={() => navigate(`/management/employees/${employee.id}/edit`)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton aria-label={`刪除 ${employee.username}`} onClick={() => setDeleteTarget(employee)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={total}
          page={query.page - 1}
          rowsPerPage={query.pageSize}
          rowsPerPageOptions={[10, 20, 50]}
          onPageChange={(_event, page) => onQueryChange({ ...query, page: page + 1 })}
          onRowsPerPageChange={(event) => onQueryChange({ page: 1, pageSize: Number(event.target.value) })}
        />
      </TableContainer>
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="刪除員工"
        message={`確定要刪除員工「${deleteTarget?.nickname || deleteTarget?.username}」嗎？此操作無法復原。`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default EmployeeListScreen;
