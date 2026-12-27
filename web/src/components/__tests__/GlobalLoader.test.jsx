import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import GlobalLoader from '../GlobalLoader';

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

describe('GlobalLoader', () => {
  it('should render the loader when there are pending actions', () => {
    useSelector.mockImplementation((selector) => selector({ fetching: { pendingActionTypes: ['FOO'] } }));

    const { container } = render(<GlobalLoader />);

    expect(container.querySelector('.MuiLinearProgress-root')).toBeInTheDocument();
  });

  it('should render nothing when there are no pending actions', () => {
    useSelector.mockImplementation((selector) => selector({ fetching: { pendingActionTypes: [] } }));

    const { container } = render(<GlobalLoader />);

    expect(container).toBeEmptyDOMElement();
  });
});
