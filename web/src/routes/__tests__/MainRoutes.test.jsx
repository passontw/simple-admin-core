import { Outlet } from 'react-router';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { render, screen, waitFor } from '@testing-library/react';
import MainRoutes from '../MainRoutes';

vi.mock('layout/MainLayout', () => ({
  default: () => (
    <div>
      主版面
      <Outlet />
    </div>
  ),
}));

vi.mock('components/ProtectedRoute', () => ({
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock('screens/DashboardScreen', () => ({ default: () => <div>儀表板畫面</div> }));
vi.mock('screens/EmployeeListScreen', () => ({ default: () => <div>員工列表畫面</div> }));
vi.mock('screens/EmployeeFormScreen', () => ({ default: () => <div>員工表單畫面</div> }));
vi.mock('screens/RoleListScreen', () => ({ default: () => <div>角色列表畫面</div> }));
vi.mock('screens/RoleFormScreen', () => ({ default: () => <div>角色表單畫面</div> }));

const renderAt = (path) => {
  const router = createMemoryRouter([MainRoutes], { initialEntries: [path] });
  return render(<RouterProvider router={router} />);
};

describe('MainRoutes', () => {
  it.each([
    ['/', '儀表板畫面'],
    ['/dashboard/default', '儀表板畫面'],
    ['/management/employees', '員工列表畫面'],
    ['/management/employees/new', '員工表單畫面'],
    ['/management/employees/1/edit', '員工表單畫面'],
    ['/management/roles', '角色列表畫面'],
    ['/management/roles/new', '角色表單畫面'],
    ['/management/roles/1/edit', '角色表單畫面'],
  ])('should render the correct screen for %s', async (path, expectedText) => {
    renderAt(path);

    await waitFor(() => expect(screen.getByText(expectedText)).toBeInTheDocument());
    expect(screen.getByText('主版面')).toBeInTheDocument();
  });
});
