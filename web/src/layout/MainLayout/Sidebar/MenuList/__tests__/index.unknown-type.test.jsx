import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore, combineReducers } from 'redux';
import customization from 'reducers/customizationReducer';
import MenuList from '../index';

vi.mock('menu-items', () => ({
  default: { items: [{ id: 'unknown', type: 'unsupported' }] },
}));

describe('MenuList with an unsupported item type', () => {
  it('should render a "Menu Items Error" fallback', () => {
    const store = createStore(combineReducers({ customization }), {
      customization: { isOpen: [], borderRadius: 12 },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <MenuList />
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByText('Menu Items Error')).toBeInTheDocument();
  });
});
