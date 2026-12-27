import { lazy } from 'react';
import { render, screen } from '@testing-library/react';
import Loadable from '../Loadable';

describe('Loadable', () => {
  it('should render the lazy-loaded component once it resolves', async () => {
    const LazyComponent = lazy(() => Promise.resolve({ default: () => <div>延遲載入內容</div> }));
    const Wrapped = Loadable(LazyComponent);

    render(<Wrapped />);

    expect(await screen.findByText('延遲載入內容')).toBeInTheDocument();
  });

  it('should pass props through to the wrapped component', async () => {
    const LazyComponent = lazy(() => Promise.resolve({ default: ({ label }) => <div>{label}</div> }));
    const Wrapped = Loadable(LazyComponent);

    render(<Wrapped label="自訂標籤" />);

    expect(await screen.findByText('自訂標籤')).toBeInTheDocument();
  });
});
