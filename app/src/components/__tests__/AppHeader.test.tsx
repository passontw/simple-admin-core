import { render, screen, fireEvent } from '@testing-library/react-native';

import { AppHeader } from '../AppHeader';

describe('AppHeader', () => {
  it('顯示傳入的標題', () => {
    render(<AppHeader title="儀表板" testID="header-title" />);

    expect(screen.getByText('儀表板')).toBeTruthy();
  });

  it('沒有提供 onBack 時不顯示返回按鈕', () => {
    render(<AppHeader title="儀表板" />);

    expect(screen.queryByLabelText('Back')).toBeNull();
  });

  it('提供 onBack 時點擊返回按鈕會觸發 onBack', () => {
    const onBack = jest.fn();
    render(<AppHeader title="會員" onBack={onBack} />);

    fireEvent.press(screen.getByLabelText('Back'));

    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
