import { render } from '@testing-library/react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import types from 'constants/actionTypes';
import EmployeeFormScreenContainer from '../index';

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

const selectState = ({ current = null, saved = false, errorMessage, roleOptions = [], saving = false } = {}) =>
  useSelector.mockImplementation((selector) =>
    selector({
      employee: { current, saved, errorMessage },
      role: { options: roleOptions },
      fetching: { pendingActionTypes: saving ? ['EMPLOYEE_SAVE'] : [] },
    }),
  );

beforeEach(() => {
  vi.clearAllMocks();
});

describe('EmployeeFormScreenContainer', () => {
  it('should reset the form and load role options on mount when creating', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useParams.mockReturnValue({ id: undefined });
    selectState();

    render(<EmployeeFormScreenContainer />);

    expect(dispatch).toHaveBeenCalledWith({ type: types.EMPLOYEE_FORM_RESET });
    expect(dispatch).toHaveBeenCalledWith({ type: types.ROLE_OPTIONS });
    expect(dispatch).not.toHaveBeenCalledWith(expect.objectContaining({ type: types.EMPLOYEE_DETAIL }));
  });

  it('should load employee detail on mount when editing', () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useParams.mockReturnValue({ id: 'uuid-1' });
    selectState();

    render(<EmployeeFormScreenContainer />);

    expect(dispatch).toHaveBeenCalledWith({ type: types.EMPLOYEE_DETAIL, payload: 'uuid-1' });
  });

  it('should save with username and unconditional roleIds when creating', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useParams.mockReturnValue({ id: undefined });
    selectState();

    render(<EmployeeFormScreenContainer />);
    const view = (await import('../view')).default;
    const { onSubmit } = view.mock.calls.at(-1)[0];

    onSubmit({ username: 'newuser', nickname: 'New', roleIds: [1, 2] });

    expect(dispatch).toHaveBeenCalledWith({
      type: types.EMPLOYEE_SAVE,
      payload: { nickname: 'New', username: 'newuser', roleIds: [1, 2] },
    });
  });

  it('should save without username and omit unchanged roleIds when editing', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useParams.mockReturnValue({ id: 'uuid-1' });
    selectState({ current: { roleIds: [1, 2] } });

    render(<EmployeeFormScreenContainer />);
    const view = (await import('../view')).default;
    const { onSubmit } = view.mock.calls.at(-1)[0];

    onSubmit({ username: 'ignored', nickname: 'New', roleIds: [1, 2] });

    expect(dispatch).toHaveBeenCalledWith({
      type: types.EMPLOYEE_SAVE,
      payload: { id: 'uuid-1', nickname: 'New' },
    });
  });

  it('should include roleIds when editing and roleIds changed', async () => {
    const dispatch = vi.fn();
    useDispatch.mockReturnValue(dispatch);
    useParams.mockReturnValue({ id: 'uuid-1' });
    selectState({ current: { roleIds: [1] } });

    render(<EmployeeFormScreenContainer />);
    const view = (await import('../view')).default;
    const { onSubmit } = view.mock.calls.at(-1)[0];

    onSubmit({ username: 'ignored', nickname: 'New', roleIds: [1, 2] });

    expect(dispatch).toHaveBeenCalledWith({
      type: types.EMPLOYEE_SAVE,
      payload: { id: 'uuid-1', nickname: 'New', roleIds: [1, 2] },
    });
  });
});
