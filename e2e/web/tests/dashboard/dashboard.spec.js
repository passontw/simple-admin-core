import { test, expect } from '../../fixtures/authenticated.js';

test.describe('儀表板', () => {
  test('登入後顯示儀表板與員工、角色總數', async ({ authedPage }) => {
    await expect(authedPage.getByRole('heading', { name: '儀表板' })).toBeVisible();
    await expect(authedPage.getByText('員工總數')).toBeVisible();
    await expect(authedPage.getByText('角色總數')).toBeVisible();

    const employeeTotal = authedPage.getByTestId('dashboard-employee-total');
    const roleTotal = authedPage.getByTestId('dashboard-role-total');
    await expect(employeeTotal).not.toHaveText('0');
    await expect(roleTotal).not.toHaveText('0');
  });
});
