import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore, combineReducers } from 'redux';
import customization from 'reducers/customizationReducer';
import Sidebar from '../index';

const renderWithProviders = (props) => {
  const store = createStore(combineReducers({ customization }), {
    customization: { isOpen: [], borderRadius: 12 },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <Sidebar drawerToggle={() => {}} {...props} />
      </MemoryRouter>
    </Provider>,
  );
};

describe('Sidebar', () => {
  it('should render the menu items inside the drawer', () => {
    renderWithProviders({ drawerOpen: true });

    expect(screen.getByText('內部管理')).toBeInTheDocument();
  });

  it('should show the drawer when drawerOpen is true', () => {
    const { baseElement } = renderWithProviders({ drawerOpen: true });

    const drawer = baseElement.querySelector('.MuiDrawer-root');
    expect(drawer).not.toHaveClass('MuiModal-hidden');
  });

  it('should hide the drawer when drawerOpen is false', () => {
    const { baseElement } = renderWithProviders({ drawerOpen: false });

    const drawer = baseElement.querySelector('.MuiDrawer-root');
    expect(drawer).toHaveClass('MuiModal-hidden');
  });

  it('should use the persistent variant on desktop (md and up)', () => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: true,
      media: query,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { baseElement } = renderWithProviders({ drawerOpen: true });

    expect(baseElement.querySelector('.MuiDrawer-docked')).toBeInTheDocument();

    delete window.matchMedia;
  });

  it('should accept a window prop so the drawer can target a given container', () => {
    expect(() => renderWithProviders({ drawerOpen: true, window })).not.toThrow();
  });
});
