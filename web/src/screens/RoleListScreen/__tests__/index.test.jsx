import { render } from '@testing-library/react';
import { useDispatch, useSelector } from 'react-redux';
import types from 'constants/actionTypes';
import RoleListScreenContainer from '../index';

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
  useSelector: vi.fn(),
}));

vi.mock('../view', () => ({
  default: vi.fn(() => null),
}));

beforeEach(() => {
  vi.clearAllMocks();
  useSelector.mockImplementation((selector) => selector({ role: { list: [], total: 0 } }));
});

describe('RoleListScreenContainer', () => {
  it('should reset the form and load the default-query list on mount', () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);

    render(<RoleListScreenContainer />);

    expect(dispatch).toHaveBeenCalledWith({ type: types.ROLE_FORM_RESET });
    expect(dispatch).toHaveBeenCalledWith({ type: types.ROLE_LIST, payload: { page: 1, pageSize: 10 } });
  });

  it('should dispatch ROLE_LIST with the new query on onQueryChange', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);

    render(<RoleListScreenContainer />);
    const view = (await import('../view')).default;
    const { onQueryChange } = view.mock.calls.at(-1)[0];

    onQueryChange({ page: 2, pageSize: 10 });

    expect(dispatch).toHaveBeenCalledWith({ type: types.ROLE_LIST, payload: { page: 2, pageSize: 10 } });
  });

  it('should dispatch ROLE_DELETE with the current query on onDelete', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);

    render(<RoleListScreenContainer />);
    const view = (await import('../view')).default;
    const { onDelete } = view.mock.calls.at(-1)[0];

    onDelete(7);

    expect(dispatch).toHaveBeenCalledWith({
      type: types.ROLE_DELETE,
      payload: { ids: [7], query: { page: 1, pageSize: 10 } },
    });
  });
});
