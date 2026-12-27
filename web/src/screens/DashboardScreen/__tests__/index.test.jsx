import { render } from '@testing-library/react';
import { useDispatch, useSelector } from 'react-redux';
import types from 'constants/actionTypes';
import DashboardScreenContainer from '../index';

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
  useSelector: vi.fn(),
}));

vi.mock('../view', () => ({
  default: vi.fn(() => null),
}));

describe('DashboardScreenContainer', () => {
  it('should dispatch DASHBOARD_SUMMARY on mount and pass selector state to the view', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useSelector.mockImplementation((selector) => selector({ dashboard: { employeeTotal: 3, roleTotal: 2 } }));

    render(<DashboardScreenContainer />);

    const view = (await import('../view')).default;
    expect(dispatch).toHaveBeenCalledWith({ type: types.DASHBOARD_SUMMARY });
    expect(view).toHaveBeenCalledWith(
      expect.objectContaining({ employeeTotal: 3, roleTotal: 2 }),
      undefined,
    );
  });
});
