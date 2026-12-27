import { createMemoryRouter, RouterProvider } from 'react-router';
import { render, screen, waitFor } from '@testing-library/react';
import AuthenticationRoutes from '../AuthenticationRoutes';

vi.mock('screens/LoginScreen', () => ({
  default: () => <div>登入畫面</div>,
}));

describe('AuthenticationRoutes', () => {
  it('should render MinimalLayout wrapping LoginScreen for /login', async () => {
    const router = createMemoryRouter([AuthenticationRoutes], { initialEntries: ['/login'] });
    render(<RouterProvider router={router} />);

    await waitFor(() => expect(screen.getByText('登入畫面')).toBeInTheDocument());
  });
});
