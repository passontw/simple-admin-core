import { render } from '@testing-library/react';
import Logo from '../Logo';

describe('Logo', () => {
  it('should render the logo svg', () => {
    const { container } = render(<Logo />);

    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('width', '92');
    expect(svg).toHaveAttribute('height', '32');
  });
});
