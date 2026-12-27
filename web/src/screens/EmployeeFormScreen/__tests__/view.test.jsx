import { MemoryRouter, Routes, Route } from 'react-router';
import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import EmployeeFormScreen from '../view';

const roleOptions = [
  { id: 1, name: '管理員' },
  { id: 2, name: '員工' },
];

const renderScreen = (props) =>
  render(
    <MemoryRouter initialEntries={['/management/employees/new']}>
      <Routes>
        <Route path="/management/employees/new" element={<EmployeeFormScreen roleOptions={roleOptions} {...props} />} />
        <Route path="/management/employees" element={<div>員工列表</div>} />
      </Routes>
    </MemoryRouter>,
  );

const submit = () => fireEvent.click(screen.getByRole('button', { name: '新增' }));

describe('EmployeeFormScreen/view', () => {
  it('should render required fields for a new employee', () => {
    renderScreen({});

    expect(screen.getByText('新增員工')).toBeInTheDocument();
    expect(screen.getByLabelText('帳號 *')).toBeInTheDocument();
    expect(screen.getByLabelText('姓名 *')).toBeInTheDocument();
    expect(screen.getByLabelText('電子郵件 *')).toBeInTheDocument();
    expect(screen.getByLabelText('電話')).toBeInTheDocument();
  });

  it('should show validation errors and not submit when required fields are empty', async () => {
    const onSubmit = vi.fn();
    renderScreen({ onSubmit });

    submit();

    expect(await screen.findByText('帳號為必填')).toBeInTheDocument();
    expect(screen.getByText('姓名為必填')).toBeInTheDocument();
    expect(screen.getByText('電子郵件為必填')).toBeInTheDocument();
    expect(screen.getByText('密碼為必填')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('should call onSubmit with form values when valid', async () => {
    const onSubmit = vi.fn();
    renderScreen({ onSubmit });

    fireEvent.change(screen.getByLabelText('帳號 *'), { target: { value: 'tester' } });
    fireEvent.change(screen.getByLabelText('密碼 *'), { target: { value: 'secret1' } });
    fireEvent.change(screen.getByLabelText('姓名 *'), { target: { value: '測試員' } });
    fireEvent.change(screen.getByLabelText('電子郵件 *'), { target: { value: 'tester@example.com' } });
    submit();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      username: 'tester',
      password: 'secret1',
      nickname: '測試員',
      email: 'tester@example.com',
    });
  });

  it('should show existing employee data in edit mode and disable username field', () => {
    renderScreen({
      id: '1',
      employee: { username: 'tester', nickname: '測試員', email: 'tester@example.com', mobile: '', roleIds: [1] },
    });

    expect(screen.getByText('編輯員工')).toBeInTheDocument();
    expect(screen.getByLabelText('帳號 *')).toBeDisabled();
    expect(screen.getByDisplayValue('測試員')).toBeInTheDocument();
    expect(screen.getByText('留空表示不變更密碼')).toBeInTheDocument();
  });

  it('should allow an empty password but reject a too-short one when editing', async () => {
    renderScreen({
      id: '1',
      employee: { username: 'tester', nickname: '測試員', email: 'tester@example.com', mobile: '', roleIds: [1] },
    });

    fireEvent.change(screen.getByLabelText('密碼'), { target: { value: 'ab' } });
    fireEvent.click(screen.getByRole('button', { name: '更新' }));

    expect(await screen.findByText('密碼至少 6 個字元')).toBeInTheDocument();
  });

  it('should show the error message from the server', () => {
    renderScreen({ errorMessage: '帳號已存在' });

    expect(screen.getByTestId('employee-form-error')).toHaveTextContent('帳號已存在');
  });

  it('should disable submit button while saving', () => {
    renderScreen({ saving: true });

    expect(screen.getByRole('button', { name: '新增' })).toBeDisabled();
  });

  it('should navigate to employee list when saved', () => {
    renderScreen({ saved: true });

    expect(screen.getByText('員工列表')).toBeInTheDocument();
  });

  it('should navigate back to employee list when cancel is clicked', () => {
    renderScreen({});

    fireEvent.click(screen.getByRole('button', { name: '取消' }));

    expect(screen.getByText('員工列表')).toBeInTheDocument();
  });
});
