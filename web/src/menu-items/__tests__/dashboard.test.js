import { IconDashboard } from '@tabler/icons-react';
import dashboard from '../dashboard';

describe('dashboard menu', () => {
  it('should expose the dashboard group with a single default item', () => {
    expect(dashboard).toEqual({
      id: 'dashboard',
      title: 'Dashboard',
      type: 'group',
      children: [
        {
          id: 'default',
          title: '儀表板',
          type: 'item',
          url: '/dashboard/default',
          icon: IconDashboard,
          breadcrumbs: false,
        },
      ],
    });
  });
});
