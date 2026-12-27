import { render, screen } from '@testing-library/react-native';

import { useAppSelector } from '@/navigation/store/hooks';
import DashboardScreen from '../index';

jest.mock('@/navigation/store/hooks', () => ({
  useAppSelector: jest.fn(),
}));

const mockUseAppSelector = useAppSelector as unknown as jest.Mock;

describe('DashboardScreen', () => {
  it('沒有登入使用者時只顯示歡迎文字', () => {
    mockUseAppSelector.mockImplementation((selector) => selector({ auth: { user: {} } }));

    render(<DashboardScreen />);

    expect(screen.getByTestId('dashboard-title')).toBeTruthy();
    expect(screen.getByText('歡迎回來')).toBeTruthy();
    expect(screen.queryByTestId('dashboard-user-info')).toBeNull();
  });

  it('登入使用者時顯示暱稱與完整個人資料', () => {
    mockUseAppSelector.mockImplementation((selector) =>
      selector({ auth: { user: { id: 1, username: 'tester', nickname: '小明' } } }),
    );

    render(<DashboardScreen />);

    expect(screen.getByText('歡迎回來，小明')).toBeTruthy();
    expect(screen.getByTestId('dashboard-user-info')).toBeTruthy();
    expect(screen.getByText('ID: 1')).toBeTruthy();
    expect(screen.getByText('帳號: tester')).toBeTruthy();
    expect(screen.getByText('暱稱: 小明')).toBeTruthy();
  });
});
