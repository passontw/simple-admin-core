import { useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { roleDeleteAction, roleFormResetAction, roleListAction } from 'actions/roleActions';
import useMount from 'hooks/useMount';
import RoleListScreen from './view';

const DEFAULT_QUERY = { page: 1, pageSize: 10 };

const RoleListScreenContainer = () => {
  const dispatch = useDispatch();
  const { list, total, errorMessage } = useSelector((state) => state.role);
  const [query, setQuery] = useState(DEFAULT_QUERY);

  const load = useCallback(() => {
    dispatch(roleFormResetAction());
    dispatch(roleListAction(DEFAULT_QUERY));
  }, [dispatch]);
  useMount(load);

  const handleQueryChange = (nextQuery) => {
    setQuery(nextQuery);
    dispatch(roleListAction(nextQuery));
  };

  const handleDelete = (id) => dispatch(roleDeleteAction({ ids: [id], query }));

  return (
    <RoleListScreen
      roles={list}
      total={total}
      query={query}
      errorMessage={errorMessage}
      onQueryChange={handleQueryChange}
      onDelete={handleDelete}
    />
  );
};

export default RoleListScreenContainer;
