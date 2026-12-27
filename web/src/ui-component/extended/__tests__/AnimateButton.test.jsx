import { render, screen } from '@testing-library/react';
import AnimateButton from '../AnimateButton';

describe('AnimateButton', () => {
  it('should render children with the default scale animation', () => {
    render(
      <AnimateButton>
        <button type="button">按鈕</button>
      </AnimateButton>,
    );

    expect(screen.getByRole('button', { name: '按鈕' })).toBeInTheDocument();
  });

  it('should render children with the rotate animation type', () => {
    render(
      <AnimateButton type="rotate">
        <span>旋轉內容</span>
      </AnimateButton>,
    );

    expect(screen.getByText('旋轉內容')).toBeInTheDocument();
  });

  it('should render children with the slide animation type and up direction', () => {
    render(
      <AnimateButton type="slide" direction="up">
        <span>滑動內容</span>
      </AnimateButton>,
    );

    expect(screen.getByText('滑動內容')).toBeInTheDocument();
  });

  it('should render children with the slide animation type and default direction', () => {
    render(
      <AnimateButton type="slide" direction="right">
        <span>滑動內容2</span>
      </AnimateButton>,
    );

    expect(screen.getByText('滑動內容2')).toBeInTheDocument();
  });
});
