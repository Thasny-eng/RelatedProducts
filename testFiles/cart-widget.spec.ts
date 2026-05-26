/**
 * Cart Page Related Products Widget — Related Products for WooCommerce
 *
 * TestRail Suite 51 · Related Products-Free
 * Section 609 — Working Mode & General Settings
 *   C5504 — Enabling the widget displays related products on the cart page
 *   C5505 — Disabling the widget hides related products from the cart page
 */

import { test } from '../testUtils/fixtures';
import assertion from '../testUtils/assertions';
import testData from '../testUtils/testData';

test.describe('Cart Page Related Products Widget', () => {
  test.beforeEach(async ({ settings }) => {
    // Cart widget only renders in custom working mode; reset cart checkbox to off.
    await settings.selectWorkingMode('custom');
    await settings.toggleCartDisplay(false);
    await settings.saveSettings();
    await assertion.settingsWorkingModeIs(settings.page, 'custom');
    await assertion.settingsCartDisplayIs(settings.page, false);
  });

  test.afterEach(async ({ settings, storefront }) => {
    await storefront.clearCart();
    await settings.navigateToSettings();
    await settings.toggleCartDisplay(false);
    await settings.saveSettings();
  });

  // C5504 — Verify that enabling the widget displays related products on the cart page
  test('C5504 — Enabling the cart widget displays related products on the cart page', async ({ settings, storefront }) => {
    // Step 1: Enable the "Display Related products widget on the cart page" checkbox
    await settings.toggleCartDisplay(true);
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    await assertion.settingsCartDisplayIs(settings.page, true);
    // Step 3: Add a product to the cart and go to the Cart page
    await storefront.addToCart(testData.products.productA.id);
    await storefront.navigateToCart();
    // Expected: A Related Products section appears on the cart page
    await assertion.cartRelatedSectionVisible(storefront.page);
  });

  // C5505 — Verify that disabling the widget hides related products from the cart page
  test('C5505 — Disabling the cart widget hides related products from the cart page', async ({ settings, storefront }) => {
    // Step 1: Disable the "Display Related products widget on the cart page" checkbox
    await settings.toggleCartDisplay(false);
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    await assertion.settingsCartDisplayIs(settings.page, false);
    // Step 3: Add a product to the cart and go to the Cart page
    await storefront.addToCart(testData.products.productA.id);
    await storefront.navigateToCart();
    // Expected: The Related Products section is NOT displayed on the cart page
    await assertion.cartRelatedSectionAbsent(storefront.page);
  });
});
