import { render } from '@testing-library/react';
import { useDispatch, useSelector } from 'react-redux';
import types from 'constants/actionTypes';
import LoginScreenContainer from '../index';

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
  useSelector: vi.fn(),
}));

vi.mock('../view', () => ({
  default: vi.fn(() => null),
}));

describe('LoginScreenContainer', () => {
  it('should pass isAuth/errorMessage from auth state and dispatch SIGN_IN on handleSignIn', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useSelector.mockImplementation((selector) =>
      selector({ auth: { isAuth: false, errorMessage: '帳號或密碼錯誤' } }),
    );

    render(<LoginScreenContainer />);

    const view = (await import('../view')).default;
    expect(view).toHaveBeenCalledWith(
      expect.objectContaining({ isAuth: false, errorMessage: '帳號或密碼錯誤' }),
      undefined,
    );

    const { handleSignIn } = view.mock.calls[0][0];
    handleSignIn({ username: 'admin', password: 'secret1' });
    expect(dispatch).toHaveBeenCalledWith({
      type: types.SIGN_IN,
      payload: { username: 'admin', password: 'secret1' },
    });
  });
});
