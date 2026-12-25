import { expect } from '@playwright/test';
import { MainLayoutPage } from './MainLayoutPage.js';

export class EmployeePage {
  constructor(page) {
    this.page = page;
    this.layout = new MainLayoutPage(page);
    this.heading = page.getByRole('heading', { name: '員工管理' });
    this.createButton = page.getByRole('button', { name: '新增員工' });
    this.rows = page.getByTestId('employee-row');
    this.formError = page.getByTestId('employee-form-error');

    this.usernameInput = page.getByLabel('帳號');
    this.passwordInput = page.getByLabel('密碼');
    this.nicknameInput = page.getByLabel('姓名');
    this.emailInput = page.getByLabel('電子郵件');
    this.mobileInput = page.getByLabel('電話');
    this.submitButton = page.locator('form').getByRole('button', { name: /^(新增|更新)$/ });
  }

  async openList() {
    await this.layout.goto('/management/employees');
    await expect(this.heading).toBeVisible();
    await this.showMoreRows();
  }

  async showMoreRows() {
    await this.page.getByRole('combobox', { name: /Rows per page|每頁/ }).click();
    await this.page.getByRole('option', { name: '50' }).click();
  }

  rowOf(username) {
    return this.rows.filter({ hasText: username });
  }

  async create({ username, password, nickname, email }) {
    await this.createButton.click();
    await expect(this.page.getByRole('heading', { name: '新增員工' })).toBeVisible();
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.nicknameInput.fill(nickname);
    await this.emailInput.fill(email);
    await this.submitButton.click();
  }

  async openEdit(username) {
    await this.page.getByRole('button', { name: `編輯 ${username}` }).click();
    await expect(this.page.getByRole('heading', { name: '編輯員工' })).toBeVisible();
  }

  async remove(username) {
    await this.page.getByRole('button', { name: `刪除 ${username}` }).click();
    await this.page.getByTestId('confirm-dialog-confirm').click();
  }
}
