import { render, screen, fireEvent } from '@testing-library/react';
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

  it('should toggle without crashing on hover for the vertical slide animation', () => {
    render(
      <AnimateButton type="slide" direction="up">
        <span>垂直滑動</span>
      </AnimateButton>,
    );

    const target = screen.getByText('垂直滑動');
    fireEvent.pointerEnter(target);
    fireEvent.pointerLeave(target);

    expect(target).toBeInTheDocument();
  });

  it('should toggle without crashing on hover for the horizontal slide animation', () => {
    render(
      <AnimateButton type="slide" direction="right">
        <span>水平滑動</span>
      </AnimateButton>,
    );

    const target = screen.getByText('水平滑動');
    fireEvent.pointerEnter(target);
    fireEvent.pointerLeave(target);

    expect(target).toBeInTheDocument();
  });

  it('should accept a numeric scale for the scale animation type', () => {
    render(
      <AnimateButton type="scale" scale={1.1}>
        <span>縮放內容</span>
      </AnimateButton>,
    );

    expect(screen.getByText('縮放內容')).toBeInTheDocument();
  });
});
