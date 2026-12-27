import { MemoryRouter, Routes, Route } from 'react-router';
import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import RoleFormScreen from '../view';

const renderScreen = (props) =>
  render(
    <MemoryRouter initialEntries={['/management/roles/new']}>
      <Routes>
        <Route path="/management/roles/new" element={<RoleFormScreen {...props} />} />
        <Route path="/management/roles" element={<div>角色列表</div>} />
      </Routes>
    </MemoryRouter>,
  );

const submit = () => fireEvent.click(screen.getByRole('button', { name: '新增' }));

describe('RoleFormScreen/view', () => {
  it('should render required fields for a new role', () => {
    renderScreen({});

    expect(screen.getByText('新增角色')).toBeInTheDocument();
    expect(screen.getByLabelText('角色名稱 *')).toBeInTheDocument();
    expect(screen.getByLabelText('代碼 *')).toBeInTheDocument();
    expect(screen.getByLabelText('說明')).toBeInTheDocument();
  });

  it('should show validation errors and not submit when required fields are empty', async () => {
    const onSubmit = vi.fn();
    renderScreen({ onSubmit });

    submit();

    expect(await screen.findByText('角色名稱為必填')).toBeInTheDocument();
    expect(screen.getByText('代碼為必填')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('should call onSubmit with form values when valid', async () => {
    const onSubmit = vi.fn();
    renderScreen({ onSubmit });

    fireEvent.change(screen.getByLabelText('角色名稱 *'), { target: { value: '測試角色' } });
    fireEvent.change(screen.getByLabelText('代碼 *'), { target: { value: 'TESTER' } });
    fireEvent.change(screen.getByLabelText('說明'), { target: { value: '測試用角色' } });
    submit();

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      name: '測試角色',
      code: 'TESTER',
      remark: '測試用角色',
    });
  });

  it('should show existing role data in edit mode', () => {
    renderScreen({ id: '1', role: { name: '管理員', code: 'ADMIN', remark: '系統管理員' } });

    expect(screen.getByText('編輯角色')).toBeInTheDocument();
    expect(screen.getByDisplayValue('管理員')).toBeInTheDocument();
    expect(screen.getByDisplayValue('ADMIN')).toBeInTheDocument();
    expect(screen.getByDisplayValue('系統管理員')).toBeInTheDocument();
  });

  it('should show the error message from the server', () => {
    renderScreen({ errorMessage: '代碼已存在' });

    expect(screen.getByTestId('role-form-error')).toHaveTextContent('代碼已存在');
  });

  it('should disable submit button while saving', () => {
    renderScreen({ saving: true });

    expect(screen.getByRole('button', { name: '新增' })).toBeDisabled();
  });

  it('should navigate to role list when saved', () => {
    renderScreen({ saved: true });

    expect(screen.getByText('角色列表')).toBeInTheDocument();
  });

  it('should navigate back to role list when cancel is clicked', () => {
    renderScreen({});

    fireEvent.click(screen.getByRole('button', { name: '取消' }));

    expect(screen.getByText('角色列表')).toBeInTheDocument();
  });
});
