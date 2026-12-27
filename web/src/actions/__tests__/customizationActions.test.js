import types from 'constants/actionTypes';
import { customizationSetMenuAction } from '../customizationActions';

describe('customizationActions', () => {
  it('should create a CUSTOMIZATION_SET_MENU action', () => {
    expect(customizationSetMenuAction()).toEqual({ type: types.CUSTOMIZATION_SET_MENU });
  });
});
