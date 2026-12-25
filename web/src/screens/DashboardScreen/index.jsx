import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { dashboardSummaryAction } from 'actions/dashboardActions';
import useMount from 'hooks/useMount';
import DashboardScreen from './view';

const DashboardScreenContainer = () => {
  const dispatch = useDispatch();
  const { employeeTotal, roleTotal } = useSelector((state) => state.dashboard);

  useMount(useCallback(() => dispatch(dashboardSummaryAction()), [dispatch]));

  return <DashboardScreen employeeTotal={employeeTotal} roleTotal={roleTotal} />;
};

export default DashboardScreenContainer;
