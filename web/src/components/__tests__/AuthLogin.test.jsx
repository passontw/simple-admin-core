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
});
