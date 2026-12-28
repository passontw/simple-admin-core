import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Provider } from 'react-redux';
import { legacy_createStore as createStore, combineReducers } from 'redux';
import customization from 'reducers/customizationReducer';
import NavCollapse from '../index';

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

const menu = {
  id: 'employee',
  title: '員工管理',
  type: 'collapse',
  children: [
    { id: 'employee-list', title: '員工列表', type: 'item', url: '/management/employees' },
    { id: 'employee-add', title: '新增員工', type: 'item', url: '/management/employees/new' },
  ],
};

describe('NavCollapse', () => {
  it('should render the menu title', () => {
    renderWithProviders(<NavCollapse menu={menu} level={0} />);

    expect(screen.getByText('員工管理')).toBeInTheDocument();
  });

  it('should not render the children items until expanded', () => {
    renderWithProviders(<NavCollapse menu={menu} level={0} />);

    expect(screen.queryByText('員工列表')).not.toBeInTheDocument();
  });

  it('should show the children items after clicking the header', () => {
    renderWithProviders(<NavCollapse menu={menu} level={0} />);

    fireEvent.click(screen.getByText('員工管理'));

    expect(screen.getByText('員工列表')).toBeVisible();
    expect(screen.getByText('新增員工')).toBeVisible();
  });

  it('should show the collapse-down chevron again after clicking the header twice', () => {
    const { container } = renderWithProviders(<NavCollapse menu={menu} level={0} />);

    fireEvent.click(screen.getByText('員工管理'));
    expect(container.querySelector('.tabler-icon-chevron-up')).toBeInTheDocument();
    expect(container.querySelector('.tabler-icon-chevron-down')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('員工管理'));
    expect(container.querySelector('.tabler-icon-chevron-down')).toBeInTheDocument();
    expect(container.querySelector('.tabler-icon-chevron-up')).not.toBeInTheDocument();
  });

  it('should render nested NavCollapse items recursively', () => {
    const nestedMenu = {
      ...menu,
      children: [
        {
          id: 'nested',
          title: '巢狀選單',
          type: 'collapse',
          children: [{ id: 'nested-item', title: '巢狀項目', type: 'item', url: '/nested' }],
        },
      ],
    };

    renderWithProviders(<NavCollapse menu={nestedMenu} level={0} />);
    fireEvent.click(screen.getByText('員工管理'));

    expect(screen.getByText('巢狀選單')).toBeInTheDocument();
  });

  it('should render a "Menu Items Error" fallback for an unsupported child type', () => {
    const menuWithUnsupportedChild = {
      ...menu,
      children: [{ id: 'unknown', type: 'unsupported' }],
    };

    renderWithProviders(<NavCollapse menu={menuWithUnsupportedChild} level={0} />);
    fireEvent.click(screen.getByText('員工管理'));

    expect(screen.getByText('Menu Items Error')).toBeInTheDocument();
  });
});
