import type { Page } from '@playwright/test';
import BasePage from './basePage';
import locators from '../testUtils/locators';
import testData from '../testUtils/testData';

export default class AUTHENTICATION extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async login(): Promise<void> {
    await this.navigate(testData.url.admin);
    await this.page.locator(locators.authentication.usernameInput).fill(testData.credentials.admin.username);
    await this.page.locator(locators.authentication.passwordInput).fill(testData.credentials.admin.password);
    await this.page.locator(locators.authentication.loginButton).click();
    await this.waitForLoadState('domcontentloaded');
  }

  async logout(): Promise<void> {
    await this.page.locator(locators.authentication.adminUserMenu).hover();
    await this.page.locator(locators.authentication.logoutLink).click();
  }
}
