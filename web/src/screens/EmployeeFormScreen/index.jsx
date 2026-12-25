import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { employeeDetailAction, employeeFormResetAction, employeeSaveAction } from 'actions/employeeActions';
import { roleOptionsAction } from 'actions/roleActions';
import useMount from 'hooks/useMount';
import EmployeeFormScreen from './view';

const SAVE_ACTION_TYPE = 'EMPLOYEE_SAVE';

const withoutEmptyValues = (values) =>
  Object.fromEntries(Object.entries(values).filter(([, value]) => value !== '' && value !== undefined));

const EmployeeFormScreenContainer = () => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const { current, saved, errorMessage } = useSelector((state) => state.employee);
  const roleOptions = useSelector((state) => state.role.options);
  const saving = useSelector((state) => state.fetching.pendingActionTypes.includes(SAVE_ACTION_TYPE));

  const load = useCallback(() => {
    dispatch(employeeFormResetAction());
    dispatch(roleOptionsAction());
    if (id) dispatch(employeeDetailAction(id));
  }, [dispatch, id]);
  useMount(load);

  const handleSubmit = ({ roleIds, username, ...values }) => {
    const roleIdsChanged = !id || JSON.stringify(roleIds) !== JSON.stringify(current?.roleIds ?? []);
    dispatch(
      employeeSaveAction(
        withoutEmptyValues({
          ...values,
          id,
          username: id ? undefined : username,
          roleIds: roleIdsChanged ? roleIds : undefined,
        }),
      ),
    );
  };

  return (
    <EmployeeFormScreen
      id={id}
      employee={current}
      roleOptions={roleOptions}
      saved={saved}
      saving={saving}
      errorMessage={errorMessage}
      onSubmit={handleSubmit}
    />
  );
};

export default EmployeeFormScreenContainer;
