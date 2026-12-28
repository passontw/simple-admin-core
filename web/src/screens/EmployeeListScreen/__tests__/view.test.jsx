import { MemoryRouter, Routes, Route } from 'react-router';
import { render, fireEvent, screen } from '@testing-library/react';
import EmployeeListScreen from '../view';

const roleOptions = [
  { id: 1, name: '管理員' },
  { id: 2, name: '員工' },
];

const employees = [
  { id: 1, username: 'alice', nickname: '愛麗絲', email: 'alice@example.com', roleIds: [1], status: 1 },
  { id: 2, username: 'bob', nickname: '', email: 'bob@example.com', roleIds: [2], status: 2 },
];

const defaultQuery = { page: 1, pageSize: 10 };

const renderScreen = (props) =>
  render(
    <MemoryRouter>
      <EmployeeListScreen
        employees={employees}
        total={employees.length}
        roleOptions={roleOptions}
        query={defaultQuery}
        onQueryChange={vi.fn()}
        onDelete={vi.fn()}
        {...props}
      />
    </MemoryRouter>,
  );

describe('EmployeeListScreen/view', () => {
  it('should render a row for each employee with resolved role names and status', () => {
    renderScreen();

    const rows = screen.getAllByTestId('employee-row');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('愛麗絲');
    expect(rows[0]).toHaveTextContent('管理員');
    expect(rows[0]).toHaveTextContent('啟用');
    expect(rows[1]).toHaveTextContent('bob');
    expect(rows[1]).toHaveTextContent('員工');
    expect(rows[1]).toHaveTextContent('停用');
  });

  it('should show empty message when there are no employees', () => {
    renderScreen({ employees: [], total: 0 });

    expect(screen.getByText('尚無資料')).toBeInTheDocument();
    expect(screen.queryByTestId('employee-row')).not.toBeInTheDocument();
  });

  it('should show the error message when provided', () => {
    renderScreen({ errorMessage: '載入失敗' });

    expect(screen.getByTestId('employee-list-error')).toHaveTextContent('載入失敗');
  });

  it('should call onQueryChange when changing page', () => {
    const onQueryChange = vi.fn();
    renderScreen({ onQueryChange, total: 30 });

    fireEvent.click(screen.getByRole('button', { name: /next page/i }));

    expect(onQueryChange).toHaveBeenCalledWith({ page: 2, pageSize: 10 });
  });

  it('should call onDelete with the employee id after confirming deletion', () => {
    const onDelete = vi.fn();
    renderScreen({ onDelete });

    fireEvent.click(screen.getByLabelText('刪除 alice'));
    expect(screen.getByText(/確定要刪除員工「愛麗絲」嗎/)).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('confirm-dialog-confirm'));

    expect(onDelete).toHaveBeenCalledWith(1);
  });

  it('should not call onDelete when deletion is cancelled', () => {
    const onDelete = vi.fn();
    renderScreen({ onDelete });

    fireEvent.click(screen.getByLabelText('刪除 bob'));
    fireEvent.click(screen.getByRole('button', { name: '取消' }));

    expect(onDelete).not.toHaveBeenCalled();
  });

  it('should navigate to the new-employee page when clicking 新增員工', () => {
    render(
      <MemoryRouter initialEntries={['/management/employees']}>
        <Routes>
          <Route
            path="/management/employees"
            element={
              <EmployeeListScreen
                employees={employees}
                total={employees.length}
                roleOptions={roleOptions}
                query={defaultQuery}
                onQueryChange={vi.fn()}
                onDelete={vi.fn()}
              />
            }
          />
          <Route path="/management/employees/new" element={<div>新增員工表單</div>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: '新增員工' }));

    expect(screen.getByText('新增員工表單')).toBeInTheDocument();
  });

  it('should navigate to the edit page when clicking the edit icon', () => {
    render(
      <MemoryRouter initialEntries={['/management/employees']}>
        <Routes>
          <Route
            path="/management/employees"
            element={
              <EmployeeListScreen
                employees={employees}
                total={employees.length}
                roleOptions={roleOptions}
                query={defaultQuery}
                onQueryChange={vi.fn()}
                onDelete={vi.fn()}
              />
            }
          />
          <Route path="/management/employees/:id/edit" element={<div>編輯員工表單</div>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByLabelText('編輯 alice'));

    expect(screen.getByText('編輯員工表單')).toBeInTheDocument();
  });

  it('should reset to page 1 with the new page size when rows per page changes', () => {
    const onQueryChange = vi.fn();
    renderScreen({ onQueryChange, total: 30 });

    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: '20' }));

    expect(onQueryChange).toHaveBeenCalledWith({ page: 1, pageSize: 20 });
  });
});
