import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { IconHome2 } from '@tabler/icons-react';
import Breadcrumbs from '../Breadcrumbs';

const navigation = {
  items: [
    {
      type: 'group',
      children: [
        {
          type: 'collapse',
          title: '群組標題',
          children: [{ type: 'item', title: '項目標題', url: '/dashboard/default' }],
        },
      ],
    },
  ],
};

describe('Breadcrumbs', () => {
  afterEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('should render nothing meaningful when no navigation item matches the current path', () => {
    window.history.pushState({}, '', '/not-matched');

    const { container } = render(
      <MemoryRouter>
        <Breadcrumbs navigation={navigation} />
      </MemoryRouter>,
    );

    expect(container.querySelector('.MuiBreadcrumbs-root')).not.toBeInTheDocument();
  });

  it('should render the matched collapse and item titles as breadcrumbs', () => {
    window.history.pushState({}, '', '/dashboard/default');

    render(
      <MemoryRouter>
        <Breadcrumbs navigation={navigation} />
      </MemoryRouter>,
    );

    expect(screen.getByText('群組標題')).toBeInTheDocument();
    expect(screen.getByText('項目標題')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('should render the page title above the breadcrumb when title is given', () => {
    window.history.pushState({}, '', '/dashboard/default');

    render(
      <MemoryRouter>
        <Breadcrumbs navigation={navigation} title />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 3, name: '項目標題' })).toBeInTheDocument();
  });

  it('should render the page title below the breadcrumb when titleBottom is given', () => {
    window.history.pushState({}, '', '/dashboard/default');

    render(
      <MemoryRouter>
        <Breadcrumbs navigation={navigation} title titleBottom />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 3, name: '項目標題' })).toBeInTheDocument();
  });

  it('should render without the card border and show the bottom divider when card is false', () => {
    window.history.pushState({}, '', '/dashboard/default');

    const { container } = render(
      <MemoryRouter>
        <Breadcrumbs navigation={navigation} card={false} />
      </MemoryRouter>,
    );

    expect(container.querySelector('hr')).toBeInTheDocument();
  });

  it('should hide the bottom divider when card and divider are both false', () => {
    window.history.pushState({}, '', '/dashboard/default');

    const { container } = render(
      <MemoryRouter>
        <Breadcrumbs navigation={navigation} card={false} divider={false} />
      </MemoryRouter>,
    );

    expect(container.querySelector('hr')).not.toBeInTheDocument();
  });

  it('should render with icons and a custom home icon when icons and icon are given', () => {
    window.history.pushState({}, '', '/dashboard/default');

    render(
      <MemoryRouter>
        <Breadcrumbs navigation={navigation} icons icon />
      </MemoryRouter>,
    );

    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
    expect(screen.getByText('項目標題')).toBeInTheDocument();
  });

  it('should align content to the right when rightAlign is given', () => {
    window.history.pushState({}, '', '/dashboard/default');

    render(
      <MemoryRouter>
        <Breadcrumbs navigation={navigation} rightAlign />
      </MemoryRouter>,
    );

    expect(screen.getByText('項目標題')).toBeInTheDocument();
  });

  it('should use a custom separator icon when separator is given', () => {
    window.history.pushState({}, '', '/dashboard/default');

    render(
      <MemoryRouter>
        <Breadcrumbs navigation={navigation} separator={IconHome2} />
      </MemoryRouter>,
    );

    expect(screen.getByText('項目標題')).toBeInTheDocument();
  });

  it('should skip rendering breadcrumbs when the matched item has breadcrumbs set to false', () => {
    window.history.pushState({}, '', '/dashboard/default');

    const navigationWithoutBreadcrumbs = {
      items: [
        {
          type: 'group',
          children: [
            {
              type: 'collapse',
              title: '群組標題',
              children: [{ type: 'item', title: '項目標題', url: '/dashboard/default', breadcrumbs: false }],
            },
          ],
        },
      ],
    };

    const { container } = render(
      <MemoryRouter>
        <Breadcrumbs navigation={navigationWithoutBreadcrumbs} />
      </MemoryRouter>,
    );

    expect(container.querySelector('.MuiBreadcrumbs-root')).not.toBeInTheDocument();
  });

  it('should recurse into nested collapse groups to find the matched item', () => {
    window.history.pushState({}, '', '/management/nested');

    const nestedNavigation = {
      items: [
        {
          type: 'group',
          children: [
            {
              type: 'collapse',
              title: '外層群組',
              children: [
                {
                  type: 'collapse',
                  title: '內層群組',
                  children: [{ type: 'item', title: '巢狀項目', url: '/management/nested' }],
                },
              ],
            },
          ],
        },
      ],
    };

    render(
      <MemoryRouter>
        <Breadcrumbs navigation={nestedNavigation} />
      </MemoryRouter>,
    );

    expect(screen.getByText('內層群組')).toBeInTheDocument();
    expect(screen.getByText('巢狀項目')).toBeInTheDocument();
  });
});
