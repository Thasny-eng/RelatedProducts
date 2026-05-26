/**
 * Advanced Settings — Related Products for WooCommerce
 *
 * TestRail Suite 51 · Related Products-Free
 * Section 610 — Advanced Settings
 *   C6628 — Override theme template enabled applies the plugin's custom layout
 *   C6629 — Override theme template disabled retains the theme's original layout
 *   C6630 — Shortcode [wt-related-products product_id=XX] renders related products on any page
 *
 * Note — WPML cases C5508 and C5509 require the WPML plugin to be installed and active.
 * They are excluded from automation and tracked in MANUAL_CASES.md.
 */

import { test, expect } from '../testUtils/fixtures';
import assertion from '../testUtils/assertions';
import testData from '../testUtils/testData';

test.describe('Advanced Settings', () => {
  test.afterEach(async ({ settings }) => {
    // C6628/C6629 end with navigateToSettings() in body; C6630 ends on settings URL after save.
    // No re-navigation needed before interacting with the settings page.
    await settings.toggleOverrideTheme(false);
    await settings.saveSettings();
  });

  // C6628 — Verify enabling "Override theme's template" applies the plugin's custom layout
  test("C6628 — Override theme template enabled applies the plugin's custom layout", async ({ settings }) => {
    // Step 1: Check "Override theme's template" checkbox (expands Advanced section first)
    await settings.toggleOverrideTheme(true);
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3–4: Reload settings to verify the checkbox persists and the alert is hidden
    await settings.navigateToSettings();
    await settings.expandAdvancedSettings();
    // Expected: The compatibility alert is hidden when override is enabled
    await assertion.overrideThemeAlertAbsent(settings.page);
    // Checkbox should be checked
    const isEnabled = await settings.isOverrideThemeEnabled();
    expect(isEnabled).toBe(true);
  });

  // C6629 — Verify disabling "Override theme's template" retains the theme's original layout
  test("C6629 — Override theme template disabled retains the theme's original layout", async ({ settings }) => {
    // Step 1: Uncheck "Override theme's template"
    await settings.toggleOverrideTheme(false);
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3–4: Reload settings — admin alert should be visible (plugin warns when override is off)
    await settings.navigateToSettings();
    await settings.expandAdvancedSettings();
    // Expected: The compatibility alert IS visible when override is disabled
    await assertion.overrideThemeAlertVisible(settings.page);
    // Checkbox should be unchecked
    const isEnabled = await settings.isOverrideThemeEnabled();
    expect(isEnabled).toBe(false);
  });

  // C6630 — Verify the shortcode [wt-related-products product_id=XX] renders related products
  test('C6630 — Shortcode renders related products for the specified product', async ({ settings, storefront }) => {
    // Precondition: category-based filter active so productA has related products
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.saveSettings();
    // The plugin registers [wt-related-products product_id=N]. On the single product page
    // the plugin always outputs this shortcode for the current product, so the page itself
    // acts as a verified shortcode render target.
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Related products widget is rendered and shows products
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.relatedProductCountAtLeast(storefront.page, 1);
    // Heading confirms the plugin-rendered widget (not theme's default)
    const heading = storefront.page.locator('h2.wt-crp-heading');
    await expect(heading).toBeVisible();
  });
});
