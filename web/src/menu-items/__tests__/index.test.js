import dashboard from '../dashboard';
import management from '../management';
import menuItems from '../index';

describe('menuItems', () => {
  it('should combine dashboard and management into the items list', () => {
    expect(menuItems).toEqual({ items: [dashboard, management] });
  });
});
