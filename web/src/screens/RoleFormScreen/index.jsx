import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { roleDetailAction, roleFormResetAction, roleSaveAction } from 'actions/roleActions';
import useMount from 'hooks/useMount';
import RoleFormScreen from './view';

const SAVE_ACTION_TYPE = 'ROLE_SAVE';

const RoleFormScreenContainer = () => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const { current, saved, errorMessage } = useSelector((state) => state.role);
  const saving = useSelector((state) => state.fetching.pendingActionTypes.includes(SAVE_ACTION_TYPE));

  const load = useCallback(() => {
    dispatch(roleFormResetAction());
    if (id) dispatch(roleDetailAction(Number(id)));
  }, [dispatch, id]);
  useMount(load);

  const handleSubmit = (values) => dispatch(roleSaveAction(id ? { ...values, id: Number(id) } : values));

  return (
    <RoleFormScreen
      id={id}
      role={current}
      saved={saved}
      saving={saving}
      errorMessage={errorMessage}
      onSubmit={handleSubmit}
    />
  );
};

export default RoleFormScreenContainer;
