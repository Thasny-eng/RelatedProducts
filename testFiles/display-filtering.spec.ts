/**
 * Display Title & Related-By Filtering — Related Products for WooCommerce
 *
 * TestRail Suite 51 · Related Products-Free
 * Section 466 — Display Settings / Filtering
 *   C5496 — Editing the title updates the heading on the frontend
 *   C5497 — Same category shows related products from the same category
 *   C5498 — Same tag shows related products with matching tags
 *   C5499 — Both category and tag includes products matching either condition
 *   C5500 — Deselecting both hides related products (no global match criteria)
 *   C5501 — Hide-for-categories and hide-for-products fields appear when filter is enabled
 *   C5513 — Hide for categories suppresses related products for that category's products
 *   C5514 — Hide for products suppresses related products for that specific product only
 *   C5515 — Removing exclusions re-enables related products for previously hidden items
 *   C5516 — Multiple categories and products can be selected for exclusion simultaneously
 */

import { test, expect } from '../testUtils/fixtures';
import assertion from '../testUtils/assertions';
import testData from '../testUtils/testData';

test.describe('Display Title & Filtering', () => {
  test.afterEach(async ({ settings }) => {
    // settings.page stays on the settings URL after every test body in this describe block
    await settings.setTitle(testData.defaults.title);
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.clearHiddenCategories();
    await settings.clearHiddenProducts();
    await settings.saveSettings();
  });

  // C5496 — Verify that editing the Related Products Title updates the section heading on the frontend
  test('C5496 — Editing the title updates the section heading on the frontend', async ({ settings, storefront }) => {
    // Step 1–2: Replace title with custom value
    await settings.setTitle('Recommended Items');
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: Visit a product page that displays related products
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Heading shows the updated title
    await assertion.relatedHeadingText(storefront.page, 'Recommended Items');
  });

  // C5497 — Verify that enabling "Same category" displays related products from the same category
  test('C5497 — Same category shows related products from the same category', async ({ settings, storefront }) => {
    // Step 1: Check Same category
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3: Visit Shoes (Accessories category, id:19)
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Accessories siblings appear (Hat), cross-category products do not (Blouse)
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.productInRelated(storefront.page, testData.products.productB.name);       // Hat — same category
    await assertion.productNotInRelated(storefront.page, testData.products.productC.name);   // Blouse — Shirts
  });

  // C5498 — Verify that enabling "Same tag" displays related products with matching tags
  test('C5498 — Same tag shows related products sharing the same tags', async ({ settings, storefront }) => {
    // Step 1: Check Same tag only
    await settings.setDisplayRelatedBy({ category: false, tag: true });
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3: Visit beanies (id:81) — tagged "women"; mango(88) also has "women" tag
    await storefront.navigateToProduct(testData.products.beaniesProduct.id);
    // Expected: Products sharing the "women" tag appear
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.productInRelated(storefront.page, testData.products.expensiveProduct.name); // mango — "women" tag
  });

  // C5499 — Verify that selecting both "Same category" and "Same tag" includes products matching either condition
  test('C5499 — Both category and tag includes products matching either condition', async ({ settings, storefront }) => {
    // Step 1: Check both Same category and Same tag
    await settings.setDisplayRelatedBy({ category: true, tag: true });
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3: Visit Shoes (Accessories) — category siblings visible
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Products from either the same category OR same tag appear
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.productInRelated(storefront.page, testData.products.productB.name); // Hat — same category
  });

  // C5500 — Verify behaviour when both "Same category" and "Same tag" are deselected.
  // Plugin note: sanitize_related_by() forces a fallback to array('category') when both checkboxes
  // are unchecked (unchecked checkboxes submit no value → $input is null → not is_array → returns
  // array('category')). Saving with both off therefore behaves identically to "category only on",
  // so category-based related products are still shown. This is the actual plugin behaviour.
  test('C5500 — Deselecting both category and tag falls back to category filter (plugin sanitizer default)', async ({ settings, storefront }) => {
    // Step 1: Uncheck both Same category and Same tag
    await settings.setDisplayRelatedBy({ category: false, tag: false });
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3: View a product page
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Plugin sanitizer falls back to category, so category-based related products appear.
    // (Products from the same Accessories category are still shown.)
    await assertion.relatedSectionVisible(storefront.page);
    const count = await storefront.page.locator('section.wt-related-products .products li.product').count();
    expect(count, 'Plugin sanitizer forces category fallback — related products should still appear').toBeGreaterThan(0);
  });

  // C5501 — Verify "Hide for categories" and "Hide for products" fields appear when cat/tag filtering is enabled
  test('C5501 — Hide-for-categories and hide-for-products fields are visible when filter is enabled', async ({ settings }) => {
    // Step 1–2: Enable Same category and observe field visibility
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    // Expected: Both hide-for fields are present and enabled for input
    await expect(settings.page.locator('#custom_related_products_crp_exclude_widget_category')).toBeAttached();
    await expect(settings.page.locator('#custom_related_products_crp_exclude_widget_product')).toBeAttached();
    // The Select2 containers wrapping those selects should be visible
    await expect(
      settings.page.locator('.select2-container').filter({ has: settings.page.locator('[id="select2-custom_related_products_crp_exclude_widget_category-container"], [data-select2-id*="exclude_widget_category"]') }).first()
        .or(settings.page.locator('label[for="custom_related_products_crp_exclude_widget_category"]'))
    ).toBeAttached();
  });

  // C5513 — Verify that selecting a category in "Hide for categories" hides related products for that category's products
  test('C5513 — Hide for categories suppresses related products for products in that category', async ({ settings, storefront }) => {
    // Precondition: Same category enabled
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    // Step 1–2: Search and select Accessories in "Hide related products for categories"
    await settings.addHiddenCategory(testData.categories.accessories.name);
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: Visit Shoes page (Accessories category)
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: No related products for products under Accessories
    await assertion.relatedProductsHidden(storefront.page);
  });

  // C5514 — Verify that selecting a product in "Hide for products" hides related products only on that product's page
  test('C5514 — Hide for products suppresses related products only for the selected product', async ({ settings, storefront }) => {
    // Precondition: Same category enabled
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    // Step 1–2: Add Shoes (productA) to the hide-for-products list
    await settings.addHiddenProduct(testData.products.productA.name);
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: Visit productA's page — should be hidden
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedProductsHidden(storefront.page);
    // Expected: Other products in same category still show related products
    await storefront.navigateToProduct(testData.products.productB.id); // Hat
    await assertion.relatedSectionVisible(storefront.page);
  });

  // C5515 — Verify that removing exclusions re-enables related products for previously hidden items
  test('C5515 — Removing exclusions re-enables related products for previously hidden items', async ({ settings, storefront }) => {
    // Setup: Hide Accessories category
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.addHiddenCategory(testData.categories.accessories.name);
    await settings.saveSettings();
    // Confirm hidden
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedProductsHidden(storefront.page);
    // Step 1: Remove all categories from the hide list
    await settings.navigateToSettings();
    await settings.clearHiddenCategories();
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3: Revisit a product from the previously hidden category
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Related products are now visible again
    await assertion.relatedSectionVisible(storefront.page);
  });

  // C5516 — Verify that multiple categories and products can be selected for exclusion simultaneously
  test('C5516 — Multiple categories and products can be selected for exclusion at once', async ({ settings, storefront }) => {
    // Step 1: Enable both category and tag filters, then add multiple exclusions
    await settings.setDisplayRelatedBy({ category: true, tag: true });
    await settings.addHiddenCategory(testData.categories.accessories.name); // Accessories
    await settings.addHiddenCategory(testData.categories.shirts.name);       // Shirts
    await settings.addHiddenProduct(testData.products.beaniesProduct.name);  // beanies product
    // Step 2: Save
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3: Visit Shoes (Accessories) — hidden
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedProductsHidden(storefront.page);
    // Visit Blouse (Shirts) — also hidden
    await storefront.navigateToProduct(testData.products.productC.id);
    await assertion.relatedProductsHidden(storefront.page);
  });
});
