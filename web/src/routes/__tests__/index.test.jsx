import { createElement } from 'react';
import { MemoryRouter } from 'react-router';
import { render, screen } from '@testing-library/react';
import ThemeRoutes from '../index';

vi.mock('../MainRoutes', () => ({
  default: {
    path: '/',
    element: createElement('div', null, '主要路由'),
  },
}));

vi.mock('../AuthenticationRoutes', () => ({
  default: {
    path: '/login',
    element: createElement('div', null, '登入路由'),
  },
}));

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ThemeRoutes />
    </MemoryRouter>,
  );

describe('routes/index', () => {
  it('should render MainRoutes element for /', () => {
    renderAt('/');

    expect(screen.getByText('主要路由')).toBeInTheDocument();
  });

  it('should render AuthenticationRoutes element for /login', () => {
    renderAt('/login');

    expect(screen.getByText('登入路由')).toBeInTheDocument();
  });
});
