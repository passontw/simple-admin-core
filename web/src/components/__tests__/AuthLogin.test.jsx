import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import AuthLogin from '../auth-forms/AuthLogin';

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

describe('AuthLogin', () => {
  it('should show required errors and not sign in when fields are empty', async () => {
    const handleSignIn = vi.fn();
    render(<AuthLogin handleSignIn={handleSignIn} />);

    submit();

    expect(await screen.findByText('密碼為必填')).toBeInTheDocument();
    expect(screen.getByText('帳號為必填')).toBeInTheDocument();
    expect(handleSignIn).not.toHaveBeenCalled();
  });

  it('should call handleSignIn with username and password when form is valid', async () => {
    const handleSignIn = vi.fn();
    const { container } = render(<AuthLogin handleSignIn={handleSignIn} />);

    fireEvent.change(container.querySelector('input[name="username"]'), { target: { value: 'admin' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret1' } });
    submit();

    await waitFor(() => expect(handleSignIn).toHaveBeenCalledTimes(1));
    expect(handleSignIn).toHaveBeenCalledWith(
      expect.objectContaining({ username: 'admin', password: 'secret1' }),
    );
  });

  it('should show the error message from the server', () => {
    render(<AuthLogin handleSignIn={vi.fn()} errorMessage="帳號或密碼錯誤" />);

    expect(screen.getByTestId('login-error-message')).toHaveTextContent('帳號或密碼錯誤');
  });

  it('should toggle the password field visibility when clicking the eye icon', () => {
    render(<AuthLogin handleSignIn={vi.fn()} />);

    const passwordInput = screen.getByLabelText('Password');
    expect(passwordInput).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: 'toggle password visibility' }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: 'toggle password visibility' }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('should not submit the form when mouse-downing the eye icon', () => {
    render(<AuthLogin handleSignIn={vi.fn()} />);

    fireEvent.mouseDown(screen.getByRole('button', { name: 'toggle password visibility' }));

    expect(screen.queryByText('帳號為必填')).not.toBeInTheDocument();
  });

  it('should show the thrown error message when handleSignIn throws', async () => {
    const handleSignIn = vi.fn(() => {
      throw new Error('伺服器發生錯誤');
    });
    const { container } = render(<AuthLogin handleSignIn={handleSignIn} />);

    fireEvent.change(container.querySelector('input[name="username"]'), { target: { value: 'admin' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret1' } });
    submit();

    expect(await screen.findByTestId('login-error-message')).toHaveTextContent('伺服器發生錯誤');
  });
});
