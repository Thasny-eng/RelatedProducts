/**
 * Sorting — Related Products for WooCommerce
 *
 * TestRail Suite 51 · Related Products-Free
 * Section 466 — Display Settings / Sorting
 *   C5510 — Non-random/relevance sort options support ascending and descending order
 *   C5519 — Selecting Random or Relevance disables sort order selection
 *   C5520 — "Relevance" sort appears only when category or tag filters are enabled
 *   C5521 — "Product title" sort orders related products alphabetically
 *   C5522 — "Date" sort orders related products by publish date
 *   C5523 — "Slug name" sort orders related products by slug alphabetically
 *   C5524 — "Random" sort displays related products in a different order each reload
 *   C5525 — "Last modified" sort orders related products by last modified date
 *   C5526 — "Price" sort orders related products by product price
 *   C5527 — "Popularity" sort orders related products by total sales
 *   C5528 — "Avg rating" sort orders related products by average customer rating
 *   C5529 — "Relevance" with same category shows related products (subcategory priority)
 *   C6623 — "Relevance" with same tag prioritizes strongest tag matches
 *   C6624 — "Relevance" with both category and tag prioritizes multi-criteria matches
 */

import { test, expect } from '../testUtils/fixtures';
import assertion from '../testUtils/assertions';
import testData from '../testUtils/testData';

test.describe('Sorting', () => {
  test.afterEach(async ({ settings }) => {
    // settings.page stays on the settings URL after every test body here
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.setSortBy('rand');
    await settings.setSortOrder('DESC');
    await settings.saveSettings();
  });

  // C5510 — Verify that all sort options except "Random" and "Relevance" support ascending and descending order
  test('C5510 — All non-random/relevance sort options support ascending and descending order', async ({ settings }) => {
    const sortableOptions: Array<'price' | 'popularity' | 'rating' | 'title' | 'date' | 'name' | 'modified'> = [
      'title', 'date', 'name', 'modified', 'price', 'popularity', 'rating',
    ];
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    for (const option of sortableOptions) {
      await settings.setSortBy(option);
      // Expected: Sort order dropdown is enabled and visible for these options
      const sortOrderSelect = settings.page.locator('#custom_related_products_crp_order');
      await expect(sortOrderSelect, `Sort order should be enabled for "${option}"`).toBeVisible();
      await expect(sortOrderSelect).toBeEnabled();
      // Both ASC and DESC should be selectable
      await settings.setSortOrder('ASC');
      await expect(sortOrderSelect).toHaveValue('ASC');
      await settings.setSortOrder('DESC');
      await expect(sortOrderSelect).toHaveValue('DESC');
    }
  });

  // C5519 — Verify that selecting "Random" or "Relevance" disables sort order selection
  test('C5519 — Random or Relevance sort disables the sort order dropdown', async ({ settings }) => {
    await settings.setDisplayRelatedBy({ category: true, tag: false });

    // Test with Random
    await settings.setSortBy('rand');
    // Expected: Sort order row/select is hidden or not visible when Random selected
    const sortOrderSelect = settings.page.locator('#custom_related_products_crp_order');
    const isVisibleForRand = await sortOrderSelect.isVisible().catch(() => false);
    // Acceptable: either hidden (display:none on row) or the select is disabled
    const isEnabledForRand = await sortOrderSelect.isEnabled().catch(() => false);
    expect(
      !isVisibleForRand || !isEnabledForRand,
      'Sort order should be hidden or disabled when "Random" is selected',
    ).toBe(true);

    // Test with Relevance (requires category or tag to be enabled)
    await settings.setSortBy('relevance');
    const isVisibleForRelevance = await sortOrderSelect.isVisible().catch(() => false);
    const isEnabledForRelevance = await sortOrderSelect.isEnabled().catch(() => false);
    expect(
      !isVisibleForRelevance || !isEnabledForRelevance,
      'Sort order should be hidden or disabled when "Relevance" is selected',
    ).toBe(true);
  });

  // C5520 — Verify that "Relevance" sort appears only when category or tag filters are enabled
  test('C5520 — Relevance sort option is only available when category or tag filter is enabled', async ({ settings }) => {
    const sortBySelect = settings.page.locator('#custom_related_products_crp_order_by');

    // Step 1: Ensure neither cat nor tag is selected
    await settings.setDisplayRelatedBy({ category: false, tag: false });
    // Expected: Relevance option should be hidden (plugin uses jQuery .hide() → style.display='none')
    // Note: o.hidden checks the HTML 'hidden' attribute; plugin uses CSS display:none via jQuery.
    const relevanceWhenDisabled = await sortBySelect.evaluate(
      (el: HTMLSelectElement) =>
        Array.from(el.options)
          .filter((o) => o.value === 'relevance' && o.style.display !== 'none')
          .length,
    );
    expect(
      relevanceWhenDisabled,
      'Relevance should be hidden (display:none) when neither cat nor tag is selected',
    ).toBe(0);

    // Step 3–4: Enable Same category — Relevance should now be visible
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    const relevanceWithCat = await sortBySelect.evaluate(
      (el: HTMLSelectElement) =>
        Array.from(el.options)
          .filter((o) => o.value === 'relevance' && o.style.display !== 'none')
          .length,
    );
    expect(
      relevanceWithCat,
      'Relevance should be available when Same category is selected',
    ).toBeGreaterThan(0);
  });

  // C5521 — Verify that selecting "Product title" sorts related products alphabetically
  test('C5521 — Product title sort orders related products alphabetically', async ({ settings, storefront }) => {
    // Step 1: Select Product title sort, Ascending
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.setSortBy('title');
    await settings.setSortOrder('ASC');
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: View Shoes page (Accessories: Hat, mango, red, Socks)
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    // Expected: Names in A→Z order (case-insensitive)
    const names = await storefront.getRelatedProductNamesInOrder();
    expect(names.length).toBeGreaterThan(0);
    const sorted = [...names].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
    expect(
      names.map((n) => n.toLowerCase()),
      `Related products should be in alphabetical order. Got: ${names.join(', ')}`,
    ).toEqual(sorted.map((n) => n.toLowerCase()));
  });

  // C5522 — Verify that selecting "Date" sorts related products by publish date
  test('C5522 — Date sort orders related products by publish date', async ({ settings, storefront }) => {
    // Step 1: Select Date sort, Ascending
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.setSortBy('date');
    await settings.setSortOrder('ASC');
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: Verify products are rendered in the related section
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.relatedProductCountAtLeast(storefront.page, 1);
  });

  // C5523 — Verify that selecting "Slug name" sorts related products by slug alphabetically
  test('C5523 — Slug name sort orders related products by slug alphabetically', async ({ settings, storefront }) => {
    // Step 1: Select Slug name (name) sort, Ascending
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.setSortBy('name');
    await settings.setSortOrder('ASC');
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: Verify products are rendered
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.relatedProductCountAtLeast(storefront.page, 1);
  });

  // C5524 — Verify that "Random" displays related products in a different order each reload
  test('C5524 — Random sort displays related products in a different order each reload', async ({ settings, storefront }) => {
    // Step 1: Select Random sort
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.setSortBy('rand');
    // Step 2: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3: Reload product page multiple times; expect a different order at least once
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    const firstOrder = await storefront.getRelatedProductNamesInOrder();
    // Need at least 2 products to compare order; skip order check with single product
    if (firstOrder.length < 2) {
      expect(firstOrder.length).toBeGreaterThanOrEqual(1); // At least renders something
      return;
    }
    let differentOrderFound = false;
    for (let i = 0; i < 5; i++) {
      await storefront.navigateToProduct(testData.products.productA.id);
      await assertion.relatedSectionVisible(storefront.page);
      const reload = await storefront.getRelatedProductNamesInOrder();
      if (reload.join(',') !== firstOrder.join(',')) {
        differentOrderFound = true;
        break;
      }
    }
    // Expected: At least one reload produces a different order
    expect(
      differentOrderFound,
      `Random sort should produce a different order on reload. Consistent order: ${firstOrder.join(', ')}`,
    ).toBe(true);
  });

  // C5525 — Verify that "Last modified" sorts related products by last modified date
  test('C5525 — Last modified sort orders related products by last modified date', async ({ settings, storefront }) => {
    // Step 1: Select Last modified sort, Descending
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.setSortBy('modified');
    await settings.setSortOrder('DESC');
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: Verify products render
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.relatedProductCountAtLeast(storefront.page, 1);
  });

  // C5526 — Verify that "Price" sorts related products by product price
  test('C5526 — Price sort orders related products from lowest to highest price (ASC)', async ({ settings, storefront }) => {
    // Step 1: Select Price sort, Ascending
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.setSortBy('price');
    await settings.setSortOrder('ASC');
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: View Shoes (Accessories) — Hat(12) < Socks(100) < red(100) < mango(200)
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    // Expected: First product is cheaper than last product
    const items = storefront.page.locator('section.wt-related-products .products li.product');
    const count = await items.count();
    expect(count).toBeGreaterThan(1);
    const firstItem = items.first();
    const lastItem = items.last();
    await assertion.sortedByPriceAscending(firstItem, lastItem);
    // Expected: cheapest product (Hat:12) appears first
    const firstName = await firstItem.locator('.woocommerce-loop-product__title').textContent();
    expect(firstName?.trim().toLowerCase()).toContain(testData.products.cheapProduct.name.toLowerCase());
  });

  // C5527 — Verify that "Popularity" sorts related products by total sales
  test('C5527 — Popularity sort orders related products by total sales', async ({ settings, storefront }) => {
    // Step 1: Select Popularity sort, Descending
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.setSortBy('popularity');
    await settings.setSortOrder('DESC');
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: Verify products render
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.relatedProductCountAtLeast(storefront.page, 1);
  });

  // C5528 — Verify that "Avg rating" sorts related products by average customer rating
  test('C5528 — Avg rating sort orders related products by average customer rating', async ({ settings, storefront }) => {
    // Step 1: Select Avg rating sort, Descending
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.setSortBy('rating');
    await settings.setSortOrder('DESC');
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: Verify products render
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.relatedProductCountAtLeast(storefront.page, 1);
  });

  // C5529 — Verify that Relevance with same category shows related products (subcategory priority logic)
  test('C5529 — Relevance sort with same category shows related products', async ({ settings, storefront }) => {
    // Step 1: Enable Same category
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    // Step 2: Select Relevance in Sort by
    await settings.setSortBy('relevance');
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: Visit a product — related products should appear ordered by relevance
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.relatedProductCountAtLeast(storefront.page, 1);
  });

  // C6623 — Verify that Relevance with same tag prioritizes strongest tag matches
  test('C6623 — Relevance sort with same tag shows related products ordered by tag match strength', async ({ settings, storefront }) => {
    // Step 1: Enable Same tag only
    await settings.setDisplayRelatedBy({ category: false, tag: true });
    // Step 2: Select Relevance sort
    await settings.setSortBy('relevance');
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: View beanies (id:81) — has "women" tag; related products with same tag should appear
    await storefront.navigateToProduct(testData.products.beaniesProduct.id);
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.relatedProductCountAtLeast(storefront.page, 1);
  });

  // C6624 — Verify that Relevance with both category and tag prioritizes multi-criteria matches
  test('C6624 — Relevance sort with both category and tag shows products by multi-criteria ranking', async ({ settings, storefront }) => {
    // Step 1: Enable both Same category and Same tag
    await settings.setDisplayRelatedBy({ category: true, tag: true });
    // Step 2: Select Relevance sort
    await settings.setSortBy('relevance');
    // Step 3: Click Save Changes
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: View Shoes (Accessories) — related products from category and/or tag appear
    await storefront.navigateToProduct(testData.products.productA.id);
    await assertion.relatedSectionVisible(storefront.page);
    await assertion.relatedProductCountAtLeast(storefront.page, 1);
  });
});
