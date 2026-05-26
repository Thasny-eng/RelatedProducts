/**
 * Product-Level Custom Related Products Settings — Related Products for WooCommerce
 *
 * TestRail Suite 51 · Related Products-Free
 * Section 611 — Product-Level Settings (Linked Products tab)
 *   C5517 — Custom related product configuration section appears in the product edit screen
 *   C5518 — Related products are shown based on selected category in custom settings
 *   C6634 — Related products are shown based on selected tag in custom settings
 *   C6635 — Exact products selected in custom settings are displayed as related
 *   C6636 — Related products can be filtered by attribute in custom settings
 *   C6637 — Products in selected exclude categories are not shown as related
 *
 * All tests use productA (Shoes, id:70) as the product being edited.
 * afterEach clears all product-level fields and saves to restore clean state.
 */

import { test, expect } from '../testUtils/fixtures';
import assertion from '../testUtils/assertions';
import testData from '../testUtils/testData';

test.describe('Product-Level Custom Related Products', () => {
  test.afterEach(async ({ productEdit }) => {
    // Clean up all product-level overrides on productA
    await productEdit.navigateToProduct(testData.products.productA.id);
    await productEdit.goToLinkedProductsTab();
    await productEdit.clearRelatedProducts();
    await productEdit.clearRelatedCategories();
    await productEdit.clearRelatedTags();
    await productEdit.clearRelatedAttributes();
    await productEdit.clearExcludedCategories();
    await productEdit.saveProduct();
  });

  // C5517 — Verify that the custom related product section appears in the product edit screen
  test('C5517 — Custom related product config section appears in Linked Products tab', async ({ productEdit }) => {
    // Step 1: Edit any WooCommerce product
    await productEdit.navigateToProduct(testData.products.productA.id);
    // Step 2–3: Go to Linked Products tab and look for custom related product fields
    await productEdit.goToLinkedProductsTab();
    // Expected: All custom related product fields are present
    await expect(productEdit.page.locator('#crp_related_ids')).toBeAttached();           // Products
    await expect(productEdit.page.locator('#crp_related_product_cats')).toBeAttached();  // Categories
    await expect(productEdit.page.locator('#crp_related_product_tags')).toBeAttached();  // Tags
    await expect(productEdit.page.locator('#crp_related_product_attr')).toBeAttached();  // Attributes
    await expect(productEdit.page.locator('#crp_exclude_cats')).toBeAttached();          // Exclude categories
    // No working-mode warning (custom mode is on from global defaults)
    await assertion.linkedProductsModeWarningAbsent(productEdit.page);
  });

  // C5518 — Verify that related products are shown based on selected category in custom settings
  test('C5518 — Related products shown based on category selected in custom settings', async ({ productEdit, storefront }) => {
    // Step 1: In custom settings, select Shirts category (Blouse, Shirt, Shirt-Cream, Shirt-Green are in Shirts)
    await productEdit.navigateToProduct(testData.products.productA.id);
    await productEdit.goToLinkedProductsTab();
    await productEdit.setRelatedByCategory(testData.categories.shirts.name);
    // Step 2: Save the product
    await productEdit.saveProduct();
    // Step 3: Visit productA on the frontend
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Products from Shirts category appear (Blouse)
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.productInRelated(storefront.page, testData.products.productC.name); // Blouse (Shirts)
  });

  // C6634 — Verify that related products are shown based on selected tag in custom settings
  test('C6634 — Related products shown based on tag selected in custom settings', async ({ productEdit, storefront }) => {
    // Step 1: In custom settings, select "women" tag
    await productEdit.navigateToProduct(testData.products.productA.id);
    await productEdit.goToLinkedProductsTab();
    await productEdit.setRelatedByTag(testData.tags.women.name);
    // Step 2: Save the product
    await productEdit.saveProduct();
    // Step 3: Visit productA on the frontend
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Products with "women" tag appear (beanies, mango, etc.)
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.productInRelated(storefront.page, testData.products.beaniesProduct.name); // beanies (women tag)
  });

  // C6635 — Verify that exactly the products selected in custom settings are displayed as related
  test('C6635 — Exact products selected in custom settings are displayed as related', async ({ productEdit, storefront }) => {
    // Step 1: Select Hat (productB) as a manually related product
    await productEdit.navigateToProduct(testData.products.productA.id);
    await productEdit.goToLinkedProductsTab();
    await productEdit.searchAndSelectRelatedProduct(testData.products.productB.name); // Hat
    // Step 2: Save the product
    await productEdit.saveProduct();
    // Step 3: View productA on the frontend
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Hat appears in the related products section
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.productInRelated(storefront.page, testData.products.productB.name); // Hat
  });

  // C6636 — Verify that related products can be filtered by attribute in custom settings
  test('C6636 — Related products filtered by attribute selected in custom settings', async ({ productEdit, storefront }) => {
    // Step 1: In custom settings, select attribute "color:Green" (Sweater has pa_color=Green)
    await productEdit.navigateToProduct(testData.products.productA.id);
    await productEdit.goToLinkedProductsTab();
    await productEdit.setRelatedByAttribute(testData.attributes.color.name, testData.attributes.color.term); // color:Green
    // Step 2: Save the product
    await productEdit.saveProduct();
    // Step 3: View productA on the frontend
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Sweater (the only product with color:Green) appears in related
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.productInRelated(storefront.page, testData.products.sweater.name); // Sweater
  });

  // C6637 — Verify that products in selected exclude categories are not shown as related
  test('C6637 — Products in excluded categories are not shown as related products', async ({ productEdit, storefront }) => {
    // Setup: Relate by Shirts (so Blouse would appear), then exclude Shirts
    await productEdit.navigateToProduct(testData.products.productA.id);
    await productEdit.goToLinkedProductsTab();
    // Set related-by to Shirts category — Blouse/Shirt/etc. would appear
    await productEdit.setRelatedByCategory(testData.categories.shirts.name);
    // Step 1: Exclude Shirts category via the "Exclude categories" field
    await productEdit.setExcludedCategories(testData.categories.shirts.name);
    // Step 2: Save the product
    await productEdit.saveProduct();
    // Step 3: Visit frontend
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: Products from the excluded Shirts category do NOT appear
    await assertion.productNotInRelated(storefront.page, testData.products.productC.name); // Blouse
  });
});
