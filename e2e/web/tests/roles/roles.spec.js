import { test, expect } from '../../fixtures/authenticated.js';
import { RolePage } from '../../page-objects/RolePage.js';
import { uniqueCode } from '../../config.js';

test.describe('角色管理', () => {
  test('列表顯示欄位與既有角色', async ({ authedPage }) => {
    const roles = new RolePage(authedPage);
    await roles.openList();

    for (const header of ['角色名稱', '代碼', '說明', '狀態', '操作']) {
      await expect(authedPage.getByRole('columnheader', { name: header })).toBeVisible();
    }
    await expect(roles.rows.first()).toBeVisible();
  });

  test('新增角色必填欄位驗證', async ({ authedPage }) => {
    const roles = new RolePage(authedPage);
    await roles.openList();
    await roles.createButton.click();
    await roles.submitButton.click();

    await expect(authedPage.getByText('角色名稱為必填')).toBeVisible();
    await expect(authedPage.getByText('代碼為必填')).toBeVisible();
  });

  test('新增、編輯、刪除角色', async ({ authedPage }) => {
    const roles = new RolePage(authedPage);
    const code = uniqueCode('e2e');

    await roles.openList();
    await roles.create({ name: `${code}-name`, code, remark: `${code}-remark` });
    await expect(roles.heading).toBeVisible();
    await roles.showMoreRows();
    await expect(roles.rowOf(code)).toContainText(`${code}-name`);
    await expect(roles.rowOf(code)).toContainText(`${code}-remark`);

    await roles.openEdit(code);
    await expect(roles.codeInput).toHaveValue(code);
    await expect(roles.nameInput).toHaveValue(`${code}-name`);
    await roles.nameInput.fill(`${code}-edited`);
    await roles.submitButton.click();
    await expect(roles.heading).toBeVisible();
    await roles.showMoreRows();
    await expect(roles.rowOf(code)).toContainText(`${code}-edited`);

    await roles.remove(code);
    await expect(roles.rowOf(code)).toHaveCount(0);
  });
});
