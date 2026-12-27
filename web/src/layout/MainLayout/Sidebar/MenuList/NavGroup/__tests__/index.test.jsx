import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore, combineReducers } from 'redux';
import customization from 'reducers/customizationReducer';
import NavGroup from '../index';

const renderWithProviders = (ui) => {
  const store = createStore(combineReducers({ customization }), {
    customization: { isOpen: [], borderRadius: 12 },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>,
  );
};

describe('NavGroup', () => {
  it('should render the group title and caption when provided', () => {
    const item = {
      id: 'management',
      title: '內部管理',
      caption: '員工與角色',
      children: [],
    };

    renderWithProviders(<NavGroup item={item} />);

    expect(screen.getByText('內部管理')).toBeInTheDocument();
    expect(screen.getByText('員工與角色')).toBeInTheDocument();
  });

  it('should not render a subheader when the group has no title', () => {
    const item = { id: 'dashboard', children: [{ id: 'default', title: '儀表板', type: 'item', url: '/dashboard/default' }] };

    renderWithProviders(<NavGroup item={item} />);

    expect(screen.getByText('儀表板')).toBeInTheDocument();
  });

  it('should render an item child as a NavItem link', () => {
    const item = {
      id: 'dashboard',
      title: 'Dashboard',
      children: [{ id: 'default', title: '儀表板', type: 'item', url: '/dashboard/default' }],
    };

    renderWithProviders(<NavGroup item={item} />);

    expect(screen.getByRole('button', { name: '儀表板' })).toHaveAttribute('href', '/dashboard/default');
  });

  it('should render a collapse child as a NavCollapse header', () => {
    const item = {
      id: 'management',
      title: '內部管理',
      children: [
        {
          id: 'employee',
          title: '員工管理',
          type: 'collapse',
          children: [{ id: 'employee-list', title: '員工列表', type: 'item', url: '/management/employees' }],
        },
      ],
    };

    renderWithProviders(<NavGroup item={item} />);

    expect(screen.getByText('員工管理')).toBeInTheDocument();
    expect(screen.queryByText('員工列表')).not.toBeInTheDocument();
  });

  it('should render an error message for an unknown child type', () => {
    const item = {
      id: 'broken',
      title: 'Broken',
      children: [{ id: 'unknown', type: 'unsupported' }],
    };

    renderWithProviders(<NavGroup item={item} />);

    expect(screen.getByText('Menu Items Error')).toBeInTheDocument();
  });
});
