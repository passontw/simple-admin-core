import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import LogoSection from '../index';
import config from 'config';

describe('LogoSection', () => {
  it('should render the logo as a link to the default path', () => {
    render(
      <MemoryRouter>
        <LogoSection />
      </MemoryRouter>,
    );

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', config.defaultPath);
    expect(link.querySelector('svg')).toBeInTheDocument();
  });
});
