import { renderHook } from '@testing-library/react';
import useScriptRef from '../useScriptRef';

describe('useScriptRef', () => {
  it('should return a ref whose current value is true while mounted', () => {
    const { result } = renderHook(() => useScriptRef());

    expect(result.current.current).toBe(true);
  });

  it('should set the ref current value to false after unmount', () => {
    const { result, unmount } = renderHook(() => useScriptRef());

    unmount();

    expect(result.current.current).toBe(false);
  });
});
