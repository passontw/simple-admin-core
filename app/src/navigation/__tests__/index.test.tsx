import { render, screen } from '@testing-library/react-native';

import { useAppSelector } from '../store/hooks';
import { Navigation } from '../index';

jest.mock('../store/hooks', () => ({
  useAppSelector: jest.fn(),
}));

jest.mock('../screens/DashboardScreen', () => {
  const { Text } = require('react-native');
  return function MockDashboardScreen() {
    return <Text>mock-dashboard</Text>;
  };
});

jest.mock('../screens/MemberScreen', () => {
  const { Text } = require('react-native');
  return function MockMemberScreen() {
    return <Text>mock-member</Text>;
  };
});

jest.mock('../screens/LoginScreen', () => {
  const { Text } = require('react-native');
  return function MockLoginScreen() {
    return <Text>mock-login</Text>;
  };
});

const mockUseAppSelector = useAppSelector as unknown as jest.Mock;

function mockAuthState({ isAuth = false, pendingActionTypes = [] as string[] } = {}) {
  mockUseAppSelector.mockImplementation((selector) =>
    selector({ auth: { isAuth }, fetching: { pendingActionTypes } }),
  );
}

describe('Navigation', () => {
  it('未登入時顯示登入畫面', () => {
    mockAuthState({ isAuth: false });

    render(<Navigation />);

    expect(screen.getByText('mock-login')).toBeTruthy();
    expect(screen.queryByText('mock-dashboard')).toBeNull();
  });

  it('已登入時顯示主要頁籤畫面', () => {
    mockAuthState({ isAuth: true });

    render(<Navigation />);

    expect(screen.getByText('mock-dashboard')).toBeTruthy();
    expect(screen.queryByText('mock-login')).toBeNull();
  });
});
