import { render, screen, fireEvent } from '@testing-library/react-native';

import { useAppDispatch, useAppSelector } from '@/navigation/store/hooks';
import { signOutAction } from '@/navigation/store/actions/authActions';
import MemberScreen from '../index';

jest.mock('@/navigation/store/hooks', () => ({
  useAppDispatch: jest.fn(),
  useAppSelector: jest.fn(),
}));

const mockUseAppDispatch = useAppDispatch as unknown as jest.Mock;
const mockUseAppSelector = useAppSelector as unknown as jest.Mock;

describe('MemberScreen', () => {
  const dispatch = jest.fn();

  beforeEach(() => {
    dispatch.mockClear();
    mockUseAppDispatch.mockReturnValue(dispatch);
  });

  it('沒有登入使用者時不顯示個人資訊區塊', () => {
    mockUseAppSelector.mockImplementation((selector) => selector({ auth: { user: {} } }));

    render(<MemberScreen />);

    expect(screen.getByTestId('member-title')).toBeTruthy();
    expect(screen.queryByTestId('member-user-info')).toBeNull();
  });

  it('登入使用者時顯示個人資訊', () => {
    mockUseAppSelector.mockImplementation((selector) =>
      selector({ auth: { user: { id: 2, username: 'tester', nickname: '小華' } } }),
    );

    render(<MemberScreen />);

    expect(screen.getByTestId('member-user-info')).toBeTruthy();
    expect(screen.getByText('2')).toBeTruthy();
    expect(screen.getByText('tester')).toBeTruthy();
    expect(screen.getByText('小華')).toBeTruthy();
  });

  it('點擊登出按鈕會 dispatch 登出 action', () => {
    mockUseAppSelector.mockImplementation((selector) => selector({ auth: { user: {} } }));

    render(<MemberScreen />);

    fireEvent.press(screen.getByTestId('logout-button'));

    expect(dispatch).toHaveBeenCalledWith(signOutAction());
  });
});
