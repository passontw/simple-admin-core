import { MemoryRouter } from 'react-router';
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
});
