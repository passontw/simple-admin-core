import { render } from '@testing-library/react';
import { useDispatch, useSelector } from 'react-redux';
import types from 'constants/actionTypes';
import EmployeeListScreenContainer from '../index';

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
  useSelector: vi.fn(),
}));

vi.mock('../view', () => ({
  default: vi.fn(() => null),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe('EmployeeListScreenContainer', () => {
  it('should reset form and load role options and the default-query list on mount', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useSelector.mockImplementation((selector) =>
      selector({ employee: { list: [], total: 0 }, role: { options: [] } }),
    );

    render(<EmployeeListScreenContainer />);

    expect(dispatch).toHaveBeenCalledWith({ type: types.EMPLOYEE_FORM_RESET });
    expect(dispatch).toHaveBeenCalledWith({ type: types.ROLE_OPTIONS });
    expect(dispatch).toHaveBeenCalledWith({
      type: types.EMPLOYEE_LIST,
      payload: { page: 1, pageSize: 10 },
    });
  });

  it('should dispatch EMPLOYEE_LIST with the new query on onQueryChange', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useSelector.mockImplementation((selector) =>
      selector({ employee: { list: [], total: 0 }, role: { options: [] } }),
    );

    render(<EmployeeListScreenContainer />);
    const view = (await import('../view')).default;
    const { onQueryChange } = view.mock.calls.at(-1)[0];

    onQueryChange({ page: 2, pageSize: 10 });

    expect(dispatch).toHaveBeenCalledWith({
      type: types.EMPLOYEE_LIST,
      payload: { page: 2, pageSize: 10 },
    });
  });

  it('should dispatch EMPLOYEE_DELETE with the current query on onDelete', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useSelector.mockImplementation((selector) =>
      selector({ employee: { list: [], total: 0 }, role: { options: [] } }),
    );

    render(<EmployeeListScreenContainer />);
    const view = (await import('../view')).default;
    const { onDelete } = view.mock.calls.at(-1)[0];

    onDelete('uuid-1');

    expect(dispatch).toHaveBeenCalledWith({
      type: types.EMPLOYEE_DELETE,
      payload: { ids: ['uuid-1'], query: { page: 1, pageSize: 10 } },
    });
  });
});
