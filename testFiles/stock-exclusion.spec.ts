/**
 * Stock Exclusion — Related Products for WooCommerce
 *
 * TestRail Suite 51 · Related Products-Free
 * Section 466 — Display Settings
 *   C6625 — Exclude out-of-stock products removes OOS items from the widget
 *   C6626 — Exclude backorder products removes backorder items from the widget
 *   C6627 — Disabling both exclusions shows all products including OOS and backorder
 *
 * Test data (Accessories category, id:19):
 *   Shoes  (id:70)  — instock      ← productA we navigate to
 *   Hat    (id:78)  — instock      ← should always appear
 *   Socks  (id:68)  — onbackorder  ← excluded by C6626
 *   red    (id:85)  — outofstock   ← excluded by C6625
 *   mango  (id:88)  — instock
 */

import { test } from '../testUtils/fixtures';
import assertion from '../testUtils/assertions';
import testData from '../testUtils/testData';

test.describe('Stock Exclusion', () => {
  test.beforeEach(async ({ settings }) => {
    // Ensure Same category is on so Accessories siblings appear as related
    await settings.setDisplayRelatedBy({ category: true, tag: false });
  });

  test.afterEach(async ({ settings }) => {
    // settings.page stays on the settings URL after every test body here
    await settings.toggleExcludeOutOfStock(false);
    await settings.toggleExcludeBackorder(false);
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.saveSettings();
  });

  // C6625 — Verify that enabling "Exclude out of stock products" removes OOS items from the widget
  test('C6625 — Exclude out-of-stock removes OOS products from the related widget', async ({ settings, storefront }) => {
    // Step 1: Check "Exclude out of stock products"
    await settings.toggleExcludeOutOfStock(true);
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3–4: Visit Shoes (Accessories); "red" (id:85, OOS) would normally appear
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    // Expected: Out-of-stock product "red" is NOT shown
    await assertion.productNotInRelated(storefront.page, testData.products.outOfStock.name);
    // In-stock products still appear
    await assertion.productInRelated(storefront.page, testData.products.productB.name); // Hat
  });

  // C6626 — Verify that enabling "Exclude backorder products" removes backorder items from the widget
  test('C6626 — Exclude backorder removes backorder products from the related widget', async ({ settings, storefront }) => {
    // Step 1: Check "Exclude backorder products"
    await settings.toggleExcludeBackorder(true);
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3–4: Visit Shoes (Accessories); "Socks" (id:68, onbackorder) would normally appear
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    // Expected: Backorder product "Socks" is NOT shown
    await assertion.productNotInRelated(storefront.page, testData.products.backorder.name);
    // In-stock products still appear
    await assertion.productInRelated(storefront.page, testData.products.productB.name); // Hat
  });

  // C6627 — Verify that disabling both exclusions shows all related products including OOS and backorder
  test('C6627 — Disabling both exclusions shows all related products including OOS and backorder', async ({ settings, storefront }) => {
    // Step 1: Ensure both checkboxes are unchecked
    await settings.toggleExcludeOutOfStock(false);
    await settings.toggleExcludeBackorder(false);
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3–4: Visit Shoes page
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    // Expected: Both OOS and backorder products appear
    await assertion.productInRelated(storefront.page, testData.products.outOfStock.name); // red  (OOS)
    await assertion.productInRelated(storefront.page, testData.products.backorder.name);  // Socks (backorder)
  });
});
