import { render } from '@testing-library/react';
import { useSelector } from 'react-redux';
import App from '../App';

vi.mock('react-redux', () => ({
  useSelector: vi.fn(),
}));

vi.mock('../routes', () => ({
  default: vi.fn(() => <div>routes</div>),
}));

vi.mock('components/GlobalLoader', () => ({
  default: vi.fn(() => null),
}));

describe('App', () => {
  it('should render the theme provider tree with the routes without crashing', () => {
    useSelector.mockImplementation((selector) =>
      selector({ customization: { fontFamily: 'Roboto', borderRadius: 4 } }),
    );

    const { getByText } = render(<App />);

    expect(getByText('routes')).toBeInTheDocument();
  });
});
