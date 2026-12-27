import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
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
});
