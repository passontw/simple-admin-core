import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore, combineReducers } from 'redux';
import customization from 'reducers/customizationReducer';
import config from 'config';
import Header from '../index';

const renderWithProviders = (handleLeftDrawerToggle = vi.fn()) => {
  const store = createStore(combineReducers({ customization }), {
    customization: { isOpen: [], borderRadius: 12, opened: false },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <Header handleLeftDrawerToggle={handleLeftDrawerToggle} />
      </MemoryRouter>
    </Provider>,
  );
};

describe('Header', () => {
  it('should render the logo linking to the default path', () => {
    renderWithProviders();

    expect(screen.getByRole('link')).toHaveAttribute('href', config.defaultPath);
  });

  it('should render the profile section', () => {
    renderWithProviders();

    expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
  });

  it('should call handleLeftDrawerToggle when the menu avatar is clicked', () => {
    const handleLeftDrawerToggle = vi.fn();
    const { container } = renderWithProviders(handleLeftDrawerToggle);

    fireEvent.click(container.querySelector('.MuiAvatar-root'));

    expect(handleLeftDrawerToggle).toHaveBeenCalledTimes(1);
  });
});
