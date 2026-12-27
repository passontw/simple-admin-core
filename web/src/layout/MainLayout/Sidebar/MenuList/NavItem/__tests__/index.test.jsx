import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore, combineReducers } from 'redux';
import { IconDashboard } from '@tabler/icons-react';
import customization from 'reducers/customizationReducer';
import NavItem from '../index';

const renderWithProviders = (ui, { isOpen = [] } = {}) => {
  const store = createStore(combineReducers({ customization }), {
    customization: { isOpen, borderRadius: 12 },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>,
  );
};

const baseItem = { id: 'default', title: '儀表板', url: '/dashboard/default' };

describe('NavItem', () => {
  it('should render the title as a link to the item url', () => {
    renderWithProviders(<NavItem item={baseItem} level={1} />);

    const link = screen.getByRole('button', { name: '儀表板' });
    expect(link).toHaveAttribute('href', '/dashboard/default');
  });

  it('should mark the item as selected when its id is in customization.isOpen', () => {
    renderWithProviders(<NavItem item={baseItem} level={1} />, { isOpen: ['default'] });

    expect(screen.getByRole('button', { name: '儀表板' })).toHaveClass('Mui-selected');
  });

  it('should not mark the item as selected when its id is not in customization.isOpen', () => {
    renderWithProviders(<NavItem item={baseItem} level={1} />, { isOpen: ['other'] });

    expect(screen.getByRole('button', { name: '儀表板' })).not.toHaveClass('Mui-selected');
  });

  it('should render as disabled when item.disabled is true', () => {
    renderWithProviders(<NavItem item={{ ...baseItem, disabled: true }} level={1} />);

    expect(screen.getByRole('button', { name: '儀表板' })).toHaveClass('Mui-disabled');
  });

  it('should render an icon when item.icon is provided', () => {
    const { container } = renderWithProviders(<NavItem item={{ ...baseItem, icon: IconDashboard }} level={1} />);

    expect(container.querySelector('[data-testid="FiberManualRecordIcon"]')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('should render a chip when item.chip is provided', () => {
    renderWithProviders(
      <NavItem item={{ ...baseItem, chip: { color: 'primary', variant: 'outlined', size: 'small', label: 'New' } }} level={1} />,
    );

    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('should render as a plain external link when item.external is true', () => {
    renderWithProviders(<NavItem item={{ ...baseItem, url: 'https://example.com', external: true, target: true }} level={1} />);

    const link = screen.getByRole('link', { name: '儀表板' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
  });
});
