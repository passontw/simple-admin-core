import { render } from '@testing-library/react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import types from 'constants/actionTypes';
import RoleFormScreenContainer from '../index';

vi.mock('react-redux', () => ({
  useDispatch: vi.fn(),
  useSelector: vi.fn(),
}));

vi.mock('react-router', () => ({
  useParams: vi.fn(),
}));

vi.mock('../view', () => ({
  default: vi.fn(() => null),
}));

beforeEach(() => {
  vi.clearAllMocks();
  useSelector.mockImplementation((selector) =>
    selector({ role: { current: null, saved: false, errorMessage: undefined }, fetching: { pendingActionTypes: [] } }),
  );
});

describe('RoleFormScreenContainer', () => {
  it('should reset the form on mount when creating', () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useParams.mockReturnValue({ id: undefined });

    render(<RoleFormScreenContainer />);

    expect(dispatch).toHaveBeenCalledWith({ type: types.ROLE_FORM_RESET });
    expect(dispatch).not.toHaveBeenCalledWith(expect.objectContaining({ type: types.ROLE_DETAIL }));
  });

  it('should load role detail with a numeric id on mount when editing', () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useParams.mockReturnValue({ id: '5' });

    render(<RoleFormScreenContainer />);

    expect(dispatch).toHaveBeenCalledWith({ type: types.ROLE_DETAIL, payload: 5 });
  });

  it('should dispatch ROLE_SAVE without id when creating', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useParams.mockReturnValue({ id: undefined });

    render(<RoleFormScreenContainer />);
    const view = (await import('../view')).default;
    const { onSubmit } = view.mock.calls.at(-1)[0];

    onSubmit({ name: 'admin', remark: '' });

    expect(dispatch).toHaveBeenCalledWith({ type: types.ROLE_SAVE, payload: { name: 'admin', remark: '' } });
  });

  it('should dispatch ROLE_SAVE with numeric id when editing', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useParams.mockReturnValue({ id: '5' });

    render(<RoleFormScreenContainer />);
    const view = (await import('../view')).default;
    const { onSubmit } = view.mock.calls.at(-1)[0];

    onSubmit({ name: 'admin', remark: '' });

    expect(dispatch).toHaveBeenCalledWith({
      type: types.ROLE_SAVE,
      payload: { name: 'admin', remark: '', id: 5 },
    });
  });
});
