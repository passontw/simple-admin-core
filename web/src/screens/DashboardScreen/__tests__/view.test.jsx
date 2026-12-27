import { render, screen } from '@testing-library/react';
import DashboardScreen from '../view';

describe('DashboardScreen/view', () => {
  it('should render employee total and role total', () => {
    render(<DashboardScreen employeeTotal={12} roleTotal={3} />);

    expect(screen.getByText('儀表板')).toBeInTheDocument();
    expect(screen.getByTestId('dashboard-employee-total')).toHaveTextContent('12');
    expect(screen.getByTestId('dashboard-role-total')).toHaveTextContent('3');
  });

  it('should render zero totals when counts are zero', () => {
    render(<DashboardScreen employeeTotal={0} roleTotal={0} />);

    expect(screen.getByTestId('dashboard-employee-total')).toHaveTextContent('0');
    expect(screen.getByTestId('dashboard-role-total')).toHaveTextContent('0');
  });
});
