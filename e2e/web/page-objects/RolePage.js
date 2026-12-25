import { expect } from '@playwright/test';
import { MainLayoutPage } from './MainLayoutPage.js';

export class RolePage {
  constructor(page) {
    this.page = page;
    this.layout = new MainLayoutPage(page);
    this.heading = page.getByRole('heading', { name: '角色管理' });
    this.createButton = page.getByRole('button', { name: '新增角色' });
    this.rows = page.getByTestId('role-row');
    this.formError = page.getByTestId('role-form-error');

    this.nameInput = page.getByLabel('角色名稱');
    this.codeInput = page.getByLabel('代碼');
    this.remarkInput = page.getByLabel('說明');
    this.submitButton = page.locator('form').getByRole('button', { name: /^(新增|更新)$/ });
  }

  async openList() {
    await this.layout.goto('/management/roles');
    await expect(this.heading).toBeVisible();
    await this.showMoreRows();
  }

  async showMoreRows() {
    await this.page.getByRole('combobox', { name: /Rows per page|每頁/ }).click();
    await this.page.getByRole('option', { name: '50' }).click();
  }

  rowOf(code) {
    return this.rows.filter({ hasText: code });
  }

  async create({ name, code, remark }) {
    await this.createButton.click();
    await expect(this.page.getByRole('heading', { name: '新增角色' })).toBeVisible();
    await this.nameInput.fill(name);
    await this.codeInput.fill(code);
    await this.remarkInput.fill(remark);
    await this.submitButton.click();
  }

  async openEdit(code) {
    await this.page.getByRole('button', { name: `編輯 ${code}` }).click();
    await expect(this.page.getByRole('heading', { name: '編輯角色' })).toBeVisible();
  }

  async remove(code) {
    await this.page.getByRole('button', { name: `刪除 ${code}` }).click();
    await this.page.getByTestId('confirm-dialog-confirm').click();
  }
}
