import { render } from '@testing-library/react';
import Loader from '../Loader';

describe('Loader', () => {
  it('should render a linear progress indicator', () => {
    const { container } = render(<Loader />);

    expect(container.querySelector('.MuiLinearProgress-root')).toBeInTheDocument();
  });
});
