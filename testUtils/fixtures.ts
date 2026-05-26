import { test as base } from '@playwright/test';
import type { BrowserContext, Page } from '@playwright/test';
import testData from './testData';
import AUTHENTICATION from '../pageObjects/authentication';
import RELATED_PRODUCTS_SETTINGS from '../pageObjects/RELATED_PRODUCTS_SETTINGS';
import PRODUCT_EDIT from '../pageObjects/PRODUCT_EDIT';
import STOREFRONT from '../pageObjects/STOREFRONT';

// Module-level singletons (shared per Playwright worker)
let context: BrowserContext | undefined;
let adminPage: Page | undefined;
let storefrontPage: Page | undefined;

let settingsPO: RELATED_PRODUCTS_SETTINGS | undefined;
let productEditPO: PRODUCT_EDIT | undefined;
let storefrontPO: STOREFRONT | undefined;

type FixtureTypes = {
  settings: RELATED_PRODUCTS_SETTINGS;
  productEdit: PRODUCT_EDIT;
  storefront: STOREFRONT;
};

export const test = base.extend<FixtureTypes>({
  /**
   * Settings page fixture.
   * Reuses a single admin page and PO across tests in the same worker.
   * Navigates to the plugin settings page on each test use.
   */
  settings: async ({ browser }, use) => {
    if (!context) context = await browser.newContext({ storageState: 'auth/admin.json' });
    if (!adminPage) {
      adminPage = await (context as BrowserContext).newPage();
    }
    if (!settingsPO) {
      settingsPO = new RELATED_PRODUCTS_SETTINGS(adminPage as Page);
    }
    await settingsPO.navigateToSettings();
    await use(settingsPO);
  },

  /**
   * Product edit fixture.
   * Reuses the admin page; caller navigates to a specific product.
   */
  productEdit: async ({ browser }, use) => {
    if (!context) context = await browser.newContext({ storageState: 'auth/admin.json' });
    if (!adminPage) {
      adminPage = await (context as BrowserContext).newPage();
    }
    if (!productEditPO) {
      productEditPO = new PRODUCT_EDIT(adminPage as Page);
    }
    await use(productEditPO);
  },

  /**
   * Storefront fixture — second tab sharing the same browser context.
   * Uses the same context so session cookies propagate if needed.
   */
  storefront: async ({ browser }, use) => {
    if (!context) context = await browser.newContext({ storageState: 'auth/admin.json' });
    if (!storefrontPage) {
      storefrontPage = await (context as BrowserContext).newPage();
      storefrontPO = new STOREFRONT(storefrontPage as Page);
      await storefrontPO.navigate(testData.url.base);
    }
    await use(storefrontPO as STOREFRONT);
  },
});

export { expect } from '@playwright/test';
