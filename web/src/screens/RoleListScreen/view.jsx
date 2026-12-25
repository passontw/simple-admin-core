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

const RoleListScreen = ({ roles, total, query, errorMessage, onQueryChange, onDelete }) => {
  const navigate = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleConfirmDelete = () => {
    onDelete(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">角色管理</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/management/roles/new')}
        >
          新增角色
        </Button>
      </Box>
      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }} data-testid="role-list-error">
          {errorMessage}
        </Alert>
      )}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>角色名稱</TableCell>
              <TableCell>代碼</TableCell>
              <TableCell>說明</TableCell>
              <TableCell>狀態</TableCell>
              <TableCell>操作</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {roles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <Typography color="text.secondary">尚無資料</Typography>
                </TableCell>
              </TableRow>
            ) : (
              roles.map((role) => (
                <TableRow key={role.id} data-testid="role-row">
                  <TableCell>{role.name}</TableCell>
                  <TableCell>{role.code}</TableCell>
                  <TableCell>{role.remark}</TableCell>
                  <TableCell>{statusLabel(role.status)}</TableCell>
                  <TableCell>
                    <IconButton
                      aria-label={`編輯 ${role.code}`}
                      onClick={() => navigate(`/management/roles/${role.id}/edit`)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton aria-label={`刪除 ${role.code}`} onClick={() => setDeleteTarget(role)}>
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
        title="刪除角色"
        message={`確定要刪除角色「${deleteTarget?.name}」嗎？此操作無法復原。`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default RoleListScreen;
