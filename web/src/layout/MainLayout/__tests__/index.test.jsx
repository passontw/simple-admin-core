import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore, combineReducers } from 'redux';
import customization from 'reducers/customizationReducer';
import types from 'constants/actionTypes';
import MainLayout from '../index';

const renderWithProviders = (opened = false) => {
  const dispatched = [];
  const store = createStore(combineReducers({ customization }), {
    customization: { isOpen: [], borderRadius: 12, opened },
  });
  const originalDispatch = store.dispatch;
  store.dispatch = (action) => {
    dispatched.push(action);
    return originalDispatch(action);
  };

  const utils = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/dashboard/default']}>
        <Routes>
          <Route path="/dashboard/default" element={<MainLayout />}>
            <Route index element={<div>dashboard content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  );

  return { ...utils, dispatched };
};

describe('MainLayout', () => {
  it('should render the matched child route content through Outlet', () => {
    renderWithProviders();

    expect(screen.getByText('dashboard content')).toBeInTheDocument();
  });

  it('should render the sidebar menu items', () => {
    renderWithProviders();

    expect(screen.getByText('內部管理')).toBeInTheDocument();
  });

  it('should dispatch CUSTOMIZATION_SET_MENU when the drawer toggle avatar is clicked', () => {
    const { container, dispatched } = renderWithProviders();

    fireEvent.click(container.querySelector('.MuiAvatar-root'));

    expect(dispatched).toContainEqual({ type: types.CUSTOMIZATION_SET_MENU });
  });
});
