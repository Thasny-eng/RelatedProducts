/**
 * Working Mode & Settings Page — Related Products for WooCommerce
 *
 * TestRail Suite 51 · Related Products-Free
 * Section 613 — Installation & Activation
 *   C5493 — Settings page accessible from WooCommerce admin menu
 * Section 609 — Working Mode & General Settings
 *   C5494 — Custom mode enables manual product and appearance customization
 *   C5502 — Default mode uses WooCommerce's built-in related product logic
 *   C5503 — Disable mode removes the related products section from the frontend
 */

import { test, expect } from '../testUtils/fixtures';
import assertion from '../testUtils/assertions';
import testData from '../testUtils/testData';

test.describe('Working Mode', () => {
  test.afterEach(async ({ settings }) => {
    await settings.navigateToSettings();
    await settings.selectWorkingMode('custom');
    await settings.saveSettings();
  });

  // C5493 — Verify that the Related Products settings page is accessible from the WooCommerce admin menu
  test('C5493 — Settings page is accessible from the WooCommerce admin menu', async ({ settings }) => {
    // Fixture already navigated to settings page; verify it loaded with all radio options
    await expect(settings.page.locator('#custom_related_products_custom')).toBeVisible();
    await expect(settings.page.locator('#custom_related_products_default')).toBeVisible();
    await expect(settings.page.locator('#custom_related_products_disable_rp')).toBeVisible();
    // Verify page URL contains the plugin slug
    expect(settings.page.url()).toContain('page=wt-woocommerce-related-products');
  });

  // C5494 — Verify that "Custom related products" mode enables manual product and appearance customization
  test('C5494 — Custom mode enables manual product and appearance customization', async ({ settings, productEdit }) => {
    // afterEach always restores custom mode; confirm the starting state is correct
    await assertion.settingsWorkingModeIs(settings.page, 'custom');
    // Step 3–4: Go to product edit → Linked Products tab and check for manual fields
    await productEdit.navigateToProduct(testData.products.productA.id);
    await productEdit.goToLinkedProductsTab();
    // Expected: No working-mode warning in the linked-products panel
    await assertion.linkedProductsModeWarningAbsent(productEdit.page);
    // Expected: Manual selection and appearance fields are present
    await expect(productEdit.page.locator('#crp_related_ids')).toBeAttached();
    await expect(productEdit.page.locator('#crp_related_product_cats')).toBeAttached();
    await expect(productEdit.page.locator('#crp_related_product_tags')).toBeAttached();
    await expect(productEdit.page.locator('#crp_related_product_attr')).toBeAttached();
  });

  // C5502 — Verify that "Default" mode uses WooCommerce's built-in related product logic
  test('C5502 — Default mode uses WooCommerce built-in related product logic', async ({ settings, productEdit }) => {
    // Step 1: Select Default radio option
    await settings.selectWorkingMode('default');
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Expected: Default radio persists
    await assertion.settingsWorkingModeIs(settings.page, 'default');
    // Step 3: Product edit page shows a warning (manual customisation unavailable in Default mode)
    await productEdit.navigateToProduct(testData.products.productA.id);
    await productEdit.goToLinkedProductsTab();
    await assertion.linkedProductsModeWarningVisible(productEdit.page);
  });

  // C5503 — Verify that "Disable recommendation" mode removes the related products section from the frontend
  test('C5503 — Disable mode removes the related products section from the frontend', async ({ settings, storefront }) => {
    // Step 1: Select Disable recommendation radio option
    await settings.selectWorkingMode('disable');
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    await assertion.settingsWorkingModeIs(settings.page, 'disable');
    // Step 3: View any product page on frontend
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: No related cards/heading; empty section shell may remain in DOM (opacity 0).
    await assertion.relatedSectionDisabled(storefront.page);
  });
});
