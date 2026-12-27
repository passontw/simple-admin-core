import types from 'constants/actionTypes';
import { dashboardSummaryAction } from '../dashboardActions';

describe('dashboardActions', () => {
  it('should create a DASHBOARD_SUMMARY action', () => {
    expect(dashboardSummaryAction()).toEqual({ type: types.DASHBOARD_SUMMARY });
  });
});
