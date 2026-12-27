import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore, combineReducers } from 'redux';
import customization from 'reducers/customizationReducer';
import MenuList from '../index';

const renderWithProviders = () => {
  const store = createStore(combineReducers({ customization }), {
    customization: { isOpen: [], borderRadius: 12 },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <MenuList />
      </MemoryRouter>
    </Provider>,
  );
};

describe('MenuList', () => {
  it('should render a group for every top-level menu-items entry', () => {
    renderWithProviders();

    expect(screen.getByText('內部管理')).toBeInTheDocument();
  });

  it('should render the dashboard item from menu-items/dashboard', () => {
    renderWithProviders();

    expect(screen.getByRole('button', { name: '儀表板' })).toHaveAttribute('href', '/dashboard/default');
  });

  it('should render the collapse items from menu-items/management', () => {
    renderWithProviders();

    expect(screen.getByText('員工管理')).toBeInTheDocument();
    expect(screen.getByText('角色管理')).toBeInTheDocument();
  });
});
