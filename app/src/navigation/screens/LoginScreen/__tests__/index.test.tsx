import { Alert } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';

import { useAppDispatch, useAppSelector } from '@/navigation/store/hooks';
import { signInAction } from '@/navigation/store/actions/authActions';
import types from '@/navigation/store/constants/actionTypes';
import LoginScreen from '../index';

jest.mock('@/navigation/store/hooks', () => ({
  useAppDispatch: jest.fn(),
  useAppSelector: jest.fn(),
}));

const mockUseAppDispatch = useAppDispatch as unknown as jest.Mock;
const mockUseAppSelector = useAppSelector as unknown as jest.Mock;

function mockState({
  pendingActionTypes = [] as string[],
  message = '',
} = {}) {
  mockUseAppSelector.mockImplementation((selector) =>
    selector({
      fetching: { pendingActionTypes },
      auth: { message },
    }),
  );
}

describe('LoginScreen', () => {
  const dispatch = jest.fn();

  beforeEach(() => {
    dispatch.mockClear();
    mockUseAppDispatch.mockReturnValue(dispatch);
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('輸入帳號密碼後按登入會 dispatch signInAction', () => {
    mockState();

    render(<LoginScreen />);

    fireEvent.changeText(screen.getByTestId('username-input'), 'tester');
    fireEvent.changeText(screen.getByTestId('password-input'), 'secret');
    fireEvent.press(screen.getByTestId('login-button'));

    expect(dispatch).toHaveBeenCalledWith(
      signInAction({ username: 'tester', password: 'secret' }),
    );
  });

  it('帳號或密碼為空時顯示提醒且不會 dispatch', () => {
    mockState();

    render(<LoginScreen />);

    fireEvent.press(screen.getByTestId('login-button'));

    expect(Alert.alert).toHaveBeenCalledWith('錯誤', '請輸入使用者名稱和密碼');
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('登入進行中時輸入框與按鈕為停用狀態', () => {
    mockState({ pendingActionTypes: [types.SIGN_IN] });

    render(<LoginScreen />);

    expect(screen.getByTestId('username-input').props.editable).toBe(false);
    expect(screen.getByTestId('password-input').props.editable).toBe(false);
    expect(screen.getByTestId('login-button').props.accessibilityState.disabled).toBe(true);
  });

  it('登入失敗時顯示錯誤訊息', () => {
    mockState({ message: '帳號或密碼錯誤' });

    render(<LoginScreen />);

    expect(screen.getByTestId('login-error-message')).toBeTruthy();
    expect(screen.getByText('帳號或密碼錯誤')).toBeTruthy();
  });
});
