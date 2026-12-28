import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore, combineReducers } from 'redux';
import types from 'constants/actionTypes';
import ProfileSection from '../index';

const renderWithStore = () => {
  const dispatched = [];
  const store = createStore(combineReducers({ noop: (state = {}) => state }));
  const originalDispatch = store.dispatch;
  store.dispatch = (action) => {
    dispatched.push(action);
    return originalDispatch(action);
  };

  const utils = render(
    <Provider store={store}>
      <ProfileSection />
    </Provider>,
  );

  return { ...utils, dispatched };
};

describe('ProfileSection', () => {
  it('should render the profile chip closed by default', () => {
    renderWithStore();

    expect(screen.queryByText('Logout')).not.toBeInTheDocument();
  });

  it('should open the menu when the chip is clicked', () => {
    renderWithStore();

    fireEvent.click(screen.getByRole('button'));

    expect(screen.getByText('Logout')).toBeVisible();
  });

  it('should dispatch logoutAction and close the menu when Logout is clicked', () => {
    const { dispatched } = renderWithStore();

    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('Logout'));

    expect(dispatched).toContainEqual({ type: types.LOGOUT });
    expect(screen.queryByText('Logout')).not.toBeVisible();
  });

  it('should close the menu without dispatching logoutAction when closed via onClose (e.g. Escape)', () => {
    const { dispatched } = renderWithStore();

    fireEvent.click(screen.getByRole('button'));
    fireEvent.keyDown(screen.getByText('Logout'), { key: 'Escape', code: 'Escape' });

    expect(dispatched).not.toContainEqual({ type: types.LOGOUT });
    expect(screen.queryByText('Logout')).not.toBeVisible();
  });
});
