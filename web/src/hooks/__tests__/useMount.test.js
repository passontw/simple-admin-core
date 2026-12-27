import { renderHook } from '@testing-library/react';
import useMount from '../useMount';

describe('useMount', () => {
  it('should call the callback once when the component mounts', () => {
    const callback = vi.fn();

    renderHook(() => useMount(callback));

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should not call the callback again when it re-renders', () => {
    const callback = vi.fn();

    const { rerender } = renderHook(() => useMount(callback));
    rerender();
    rerender();

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should not call the callback again when a new callback reference is passed', () => {
    const firstCallback = vi.fn();
    const secondCallback = vi.fn();

    const { rerender } = renderHook(({ callback }) => useMount(callback), {
      initialProps: { callback: firstCallback },
    });
    rerender({ callback: secondCallback });

    expect(firstCallback).toHaveBeenCalledTimes(1);
    expect(secondCallback).not.toHaveBeenCalled();
  });
});
