import { MemoryRouter, Routes, Route } from 'react-router';
import { render, fireEvent, screen } from '@testing-library/react';
import RoleListScreen from '../view';

const roles = [
  { id: 1, name: '管理員', code: 'ADMIN', remark: '系統管理員', status: 1 },
  { id: 2, name: '員工', code: 'STAFF', remark: '', status: 2 },
];

const defaultQuery = { page: 1, pageSize: 10 };

const renderScreen = (props) =>
  render(
    <MemoryRouter>
      <RoleListScreen
        roles={roles}
        total={roles.length}
        query={defaultQuery}
        onQueryChange={vi.fn()}
        onDelete={vi.fn()}
        {...props}
      />
    </MemoryRouter>,
  );

describe('RoleListScreen/view', () => {
  it('should render a row for each role with name, code, remark and status', () => {
    renderScreen();

    const rows = screen.getAllByTestId('role-row');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('管理員');
    expect(rows[0]).toHaveTextContent('ADMIN');
    expect(rows[0]).toHaveTextContent('系統管理員');
    expect(rows[0]).toHaveTextContent('啟用');
    expect(rows[1]).toHaveTextContent('員工');
    expect(rows[1]).toHaveTextContent('停用');
  });

  it('should show empty message when there are no roles', () => {
    renderScreen({ roles: [], total: 0 });

    expect(screen.getByText('尚無資料')).toBeInTheDocument();
    expect(screen.queryByTestId('role-row')).not.toBeInTheDocument();
  });

  it('should show the error message when provided', () => {
    renderScreen({ errorMessage: '載入失敗' });

    expect(screen.getByTestId('role-list-error')).toHaveTextContent('載入失敗');
  });

  it('should call onQueryChange when changing rows per page', () => {
    const onQueryChange = vi.fn();
    renderScreen({ onQueryChange, total: 30 });

    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: '20' }));

    expect(onQueryChange).toHaveBeenCalledWith({ page: 1, pageSize: 20 });
  });

  it('should call onDelete with the role id after confirming deletion', () => {
    const onDelete = vi.fn();
    renderScreen({ onDelete });

    fireEvent.click(screen.getByLabelText('刪除 ADMIN'));
    expect(screen.getByText(/確定要刪除角色「管理員」嗎/)).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('confirm-dialog-confirm'));

    expect(onDelete).toHaveBeenCalledWith(1);
  });

  it('should not call onDelete when deletion is cancelled', () => {
    const onDelete = vi.fn();
    renderScreen({ onDelete });

    fireEvent.click(screen.getByLabelText('刪除 STAFF'));
    fireEvent.click(screen.getByRole('button', { name: '取消' }));

    expect(onDelete).not.toHaveBeenCalled();
  });

  it('should call onQueryChange when changing page', () => {
    const onQueryChange = vi.fn();
    renderScreen({ onQueryChange, total: 30 });

    fireEvent.click(screen.getByRole('button', { name: /next page/i }));

    expect(onQueryChange).toHaveBeenCalledWith({ page: 2, pageSize: 10 });
  });

  it('should navigate to the new-role page when clicking 新增角色', () => {
    render(
      <MemoryRouter initialEntries={['/management/roles']}>
        <Routes>
          <Route
            path="/management/roles"
            element={
              <RoleListScreen roles={roles} total={roles.length} query={defaultQuery} onQueryChange={vi.fn()} onDelete={vi.fn()} />
            }
          />
          <Route path="/management/roles/new" element={<div>新增角色表單</div>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: '新增角色' }));

    expect(screen.getByText('新增角色表單')).toBeInTheDocument();
  });

  it('should navigate to the edit page when clicking the edit icon', () => {
    render(
      <MemoryRouter initialEntries={['/management/roles']}>
        <Routes>
          <Route
            path="/management/roles"
            element={
              <RoleListScreen roles={roles} total={roles.length} query={defaultQuery} onQueryChange={vi.fn()} onDelete={vi.fn()} />
            }
          />
          <Route path="/management/roles/:id/edit" element={<div>編輯角色表單</div>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByLabelText('編輯 ADMIN'));

    expect(screen.getByText('編輯角色表單')).toBeInTheDocument();
  });
});
