export class MainLayoutPage {
  constructor(page) {
    this.page = page;
    this.profileChip = page.locator('.MuiChip-root[aria-haspopup="true"]');
    this.logoutItem = page.getByText('Logout', { exact: true });
  }

  async logout() {
    await this.profileChip.click();
    await this.logoutItem.click();
  }

  /** 以前端路由切換頁面；登入狀態只存在記憶體，不能用 page.goto 重新載入 */
  async goto(path) {
    await this.page.evaluate((target) => {
      window.history.pushState({}, '', target);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }, path);
  }
}
