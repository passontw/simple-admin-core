import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { useSelector } from 'react-redux';
import ProtectedRoute from '../ProtectedRoute';

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

const renderWithRouter = (state) => {
  useSelector.mockImplementation((selector) => selector(state));

  return render(
    <MemoryRouter initialEntries={['/private']}>
      <Routes>
        <Route
          path="/private"
          element={
            <ProtectedRoute>
              <div>私密內容</div>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<div>登入頁面</div>} />
      </Routes>
    </MemoryRouter>,
  );
};

describe('ProtectedRoute', () => {
  it('should redirect to /login when not authenticated', () => {
    renderWithRouter({ auth: { isAuth: false, token: '' } });

    expect(screen.getByText('登入頁面')).toBeInTheDocument();
    expect(screen.queryByText('私密內容')).not.toBeInTheDocument();
  });

  it('should redirect to /login when authenticated but token is missing', () => {
    renderWithRouter({ auth: { isAuth: true, token: '' } });

    expect(screen.getByText('登入頁面')).toBeInTheDocument();
  });

  it('should render children when authenticated with a token', () => {
    renderWithRouter({ auth: { isAuth: true, token: 'abc' } });

    expect(screen.getByText('私密內容')).toBeInTheDocument();
    expect(screen.queryByText('登入頁面')).not.toBeInTheDocument();
  });
});
