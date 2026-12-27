import { render, screen } from '@testing-library/react';
import NavigationScroll from '../NavigationScroll';

describe('NavigationScroll', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
  });

  it('should render its children', () => {
    render(
      <NavigationScroll>
        <div>child content</div>
      </NavigationScroll>,
    );

    expect(screen.getByText('child content')).toBeInTheDocument();
  });

  it('should scroll to the top on mount', () => {
    render(
      <NavigationScroll>
        <div>child content</div>
      </NavigationScroll>,
    );

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'smooth' });
  });

  it('should render nothing when there are no children', () => {
    const { container } = render(<NavigationScroll>{null}</NavigationScroll>);

    expect(container).toBeEmptyDOMElement();
  });
});
