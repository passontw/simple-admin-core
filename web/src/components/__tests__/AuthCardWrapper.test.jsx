import { render, screen } from '@testing-library/react';
import AuthCardWrapper from '../AuthCardWrapper';

describe('AuthCardWrapper', () => {
  it('should render children inside the card', () => {
    render(
      <AuthCardWrapper>
        <div>登入表單內容</div>
      </AuthCardWrapper>,
    );

    expect(screen.getByText('登入表單內容')).toBeInTheDocument();
  });
});
