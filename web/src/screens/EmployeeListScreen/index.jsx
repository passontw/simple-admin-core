import { useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { employeeDeleteAction, employeeFormResetAction, employeeListAction } from 'actions/employeeActions';
import { roleOptionsAction } from 'actions/roleActions';
import useMount from 'hooks/useMount';
import EmployeeListScreen from './view';

const DEFAULT_QUERY = { page: 1, pageSize: 10 };

const EmployeeListScreenContainer = () => {
  const dispatch = useDispatch();
  const { list, total, errorMessage } = useSelector((state) => state.employee);
  const roleOptions = useSelector((state) => state.role.options);
  const [query, setQuery] = useState(DEFAULT_QUERY);

  const load = useCallback(() => {
    dispatch(employeeFormResetAction());
    dispatch(roleOptionsAction());
    dispatch(employeeListAction(DEFAULT_QUERY));
  }, [dispatch]);
  useMount(load);

  const handleQueryChange = (nextQuery) => {
    setQuery(nextQuery);
    dispatch(employeeListAction(nextQuery));
  };

  const handleDelete = (id) => dispatch(employeeDeleteAction({ ids: [id], query }));

  return (
    <EmployeeListScreen
      employees={list}
      total={total}
      roleOptions={roleOptions}
      query={query}
      errorMessage={errorMessage}
      onQueryChange={handleQueryChange}
      onDelete={handleDelete}
    />
  );
};

export default EmployeeListScreenContainer;
