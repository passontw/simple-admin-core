import { render, screen } from '@testing-library/react';
import AuthWrapper1 from '../AuthWrapper1';

describe('AuthWrapper1', () => {
  it('should render children', () => {
    render(
      <AuthWrapper1>
        <div>包裹內容</div>
      </AuthWrapper1>,
    );

    expect(screen.getByText('包裹內容')).toBeInTheDocument();
  });
});
