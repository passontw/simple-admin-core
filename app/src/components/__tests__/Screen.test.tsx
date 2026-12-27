import { Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { Screen } from '../Screen';

describe('Screen', () => {
  it('顯示標題並渲染子元件內容', () => {
    render(
      <Screen title="儀表板" titleTestID="dashboard-title">
        <Text>內容區塊</Text>
      </Screen>,
    );

    expect(screen.getByTestId('dashboard-title')).toBeTruthy();
    expect(screen.getByText('儀表板')).toBeTruthy();
    expect(screen.getByText('內容區塊')).toBeTruthy();
  });
});
