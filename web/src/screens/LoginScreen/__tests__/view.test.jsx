import { MemoryRouter, Routes, Route } from 'react-router';
import { render, screen } from '@testing-library/react';
import LoginScreen from '../view';

const renderScreen = (props) =>
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginScreen {...props} />} />
        <Route path="/" element={<div>首頁</div>} />
      </Routes>
    </MemoryRouter>,
  );

describe('LoginScreen/view', () => {
  it('should render the login form when not authenticated', () => {
    renderScreen({ handleSignIn: vi.fn() });

    expect(screen.getByText('Hi, Welcome Back')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('should pass the error message down to AuthLogin', () => {
    renderScreen({ handleSignIn: vi.fn(), errorMessage: '帳號或密碼錯誤' });

    expect(screen.getByTestId('login-error-message')).toHaveTextContent('帳號或密碼錯誤');
  });

  it('should redirect to home when already authenticated', () => {
    renderScreen({ handleSignIn: vi.fn(), isAuth: true });

    expect(screen.getByText('首頁')).toBeInTheDocument();
    expect(screen.queryByText('Hi, Welcome Back')).not.toBeInTheDocument();
  });

  it('should render the stacked layout on small screens', () => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: true,
      media: query,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    renderScreen({ handleSignIn: vi.fn() });

    expect(screen.getByText('Hi, Welcome Back')).toBeInTheDocument();

    delete window.matchMedia;
  });
});
