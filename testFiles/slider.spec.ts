/**
 * Slider Settings — Related Products for WooCommerce
 *
 * TestRail Suite 51 · Related Products-Free
 * Section 609 — Working Mode & General Settings
 *   C5495 — Per-device slider product count supports desktop/tablet/mobile configuration
 *   C5506 — Disabling the slider shows static grid layout and hides slider controls
 *   C5507 — Enabling the slider activates the slidable widget
 *   C5511 — Slider customization applies when product count and slider width are adjusted
 *   C5512 — Enabling custom slider arrows overrides default nav icons
 */

import { test, expect } from '../testUtils/fixtures';
import assertion from '../testUtils/assertions';
import testData from '../testUtils/testData';

test.describe('Slider', () => {
  test.afterEach(async ({ settings }) => {
    // Restore slider defaults: enabled, width 100, per-page 3/2/1 (plugin PHP default), no custom arrows.
    // Desktop per-page must be ≤ 3 so the plugin's min-slides check (count <= desktop_view)
    // doesn't auto-disable the carousel for the 4-product Accessories category.
    await settings.toggleSlider(true);
    await settings.setSliderWidth(100);
    await settings.setNumberOfProducts(testData.defaults.numberOfProducts);
    await settings.setProductsPerPage(3, 2, 1);
    await settings.toggleCustomSliderArrow(false);
    await settings.saveSettings();
  });

  // C5495 — Verify that "Number of products to display on slider per page" supports per-device configuration
  test('C5495 — Per-device slider product count supports desktop/tablet/mobile configuration', async ({ settings }) => {
    // Step 1: Enable the slider
    await settings.toggleSlider(true);
    // Step 2: Set per-device values: Desktop=3, Tablet=2, Mobile=1
    await settings.setProductsPerPage(3, 2, 1);
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Expected: Values persist after reload
    await settings.navigateToSettings();
    await expect(settings.page.locator('#custom_related_products_crp_banner_product_width_desk')).toHaveValue('3');
    await expect(settings.page.locator('#custom_related_products_crp_banner_product_width_tab')).toHaveValue('2');
    await expect(settings.page.locator('#custom_related_products_crp_banner_product_width_mobile')).toHaveValue('1');
  });

  // C5506 — Verify that disabling the slider shows products in a static layout (no carousel)
  test('C5506 — Disabling the slider shows static layout and hides slider controls', async ({ settings, storefront }) => {
    // Step 1: Uncheck "Showcase products in a slideable widget"
    await settings.toggleSlider(false);
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    await assertion.settingsSliderIs(settings.page, false);
    // Step 3: View a page with related products
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Products displayed in non-slidable grid — no .owl-carousel
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.gridIsRendered(storefront.page);
  });

  // C5507 — Verify that enabling the slider activates the slidable widget and reveals slider settings
  test('C5507 — Enabling the slider activates the slidable widget on the frontend', async ({ settings, storefront }) => {
    // Step 1: Check "Showcase products in a slideable widget"
    await settings.toggleSlider(true);
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    await assertion.settingsSliderIs(settings.page, true);
    // Step 3: View a product page with related products
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Products appear in a horizontal owl-carousel slider
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.sliderIsRendered(storefront.page);
  });

  // C5511 — Verify that slider customization applies when product count and slider width are adjusted
  test('C5511 — Slider width and product count customization applies on the frontend', async ({ settings, storefront }) => {
    // Step 1: Enable the slider
    await settings.toggleSlider(true);
    // Step 2: Set Number of products to 10
    await settings.setNumberOfProducts(10);
    // Step 3: Set Slider width to 100%
    await settings.setSliderWidth(100);
    // Step 4: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 5: View product or cart page
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.sliderIsRendered(storefront.page);
    // Expected: Slider container expands to 100% width (plugin injects CSS max-width)
    await assertion.sliderWidthIncludes(storefront.page, '100');
  });

  // C5512 — Verify that enabling custom slider arrows overrides default icons
  test('C5512 — Enabling custom slider arrows overrides default nav icons', async ({ settings, storefront }) => {
    // Step 1: Enable the slider
    await settings.toggleSlider(true);
    // Step 2: Check "Use custom slider arrow" option
    await settings.toggleCustomSliderArrow(true);
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: View the slider on frontend
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.sliderIsRendered(storefront.page);
    // Expected: img.slider_arrow elements present (custom chevron SVG icons)
    await expect(storefront.page.locator('img.slider_arrow').first()).toBeAttached();
  });
});
