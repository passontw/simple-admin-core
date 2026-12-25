import { test, expect } from '../../fixtures/authenticated.js';
import { EmployeePage } from '../../page-objects/EmployeePage.js';
import { uniqueCode } from '../../config.js';

test.describe('員工管理', () => {
  test('列表顯示欄位與既有員工', async ({ authedPage }) => {
    const employees = new EmployeePage(authedPage);
    await employees.openList();

    for (const header of ['姓名', '電子郵件', '角色', '狀態', '操作']) {
      await expect(authedPage.getByRole('columnheader', { name: header })).toBeVisible();
    }
    await expect(employees.rows.first()).toBeVisible();
  });

  test('新增員工必填欄位驗證', async ({ authedPage }) => {
    const employees = new EmployeePage(authedPage);
    await employees.openList();
    await employees.createButton.click();
    await employees.submitButton.click();

    await expect(authedPage.getByText('帳號為必填')).toBeVisible();
    await expect(authedPage.getByText('密碼為必填')).toBeVisible();
    await expect(authedPage.getByText('姓名為必填')).toBeVisible();
    await expect(authedPage.getByText('電子郵件為必填')).toBeVisible();
  });

  test('新增、編輯、刪除員工', async ({ authedPage }) => {
    const employees = new EmployeePage(authedPage);
    const username = uniqueCode('e2e');
    const email = `${username}@example.com`;

    await employees.openList();
    await employees.create({ username, password: 'Passw0rd!', nickname: `${username}-name`, email });
    await expect(employees.heading).toBeVisible();
    await employees.showMoreRows();
    await expect(employees.rowOf(username)).toContainText(`${username}-name`);
    await expect(employees.rowOf(username)).toContainText(email);

    await employees.openEdit(username);
    await expect(employees.usernameInput).toHaveValue(username);
    await expect(employees.usernameInput).toBeDisabled();
    await expect(employees.nicknameInput).toHaveValue(`${username}-name`);
    await employees.nicknameInput.fill(`${username}-edited`);
    await employees.submitButton.click();
    await expect(employees.heading).toBeVisible();
    await employees.showMoreRows();
    await expect(employees.rowOf(username)).toContainText(`${username}-edited`);

    await employees.remove(username);
    await expect(employees.rowOf(username)).toHaveCount(0);
  });

  test('帳號重複時顯示後端錯誤訊息', async ({ authedPage }) => {
    const employees = new EmployeePage(authedPage);
    const username = uniqueCode('e2e');
    const input = { username, password: 'Passw0rd!', nickname: `${username}-name`, email: `${username}@example.com` };

    await employees.openList();
    await employees.create(input);
    await expect(employees.heading).toBeVisible();

    await employees.create({ ...input, email: `${username}2@example.com` });
    await expect(employees.formError).toBeVisible();

    await employees.layout.goto('/management/employees');
    await employees.showMoreRows();
    await employees.remove(username);
    await expect(employees.rowOf(username)).toHaveCount(0);
  });
});
