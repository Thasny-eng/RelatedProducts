/**
 * Gap Coverage — Related Products for WooCommerce
 *
 * TestRail Suite 51 · Related Products-Free
 * Section 2646 — Gap Coverage
 * Behaviours not covered by the main spec files.
 *
 * C23675 — "Number of products to display" setting limits the widget count on the frontend
 * C23676 — Default working mode shows WooCommerce native related products on the storefront
 * C23677 — Disable mode hides the cart widget even when "Show in cart" is enabled
 * C23678 — Cart widget shows products from the same category as cart items (category filter)
 * C23679 — Cart widget excludes out-of-stock products when exclusion is enabled
 * C23680 — Cart widget excludes backorder products when exclusion is enabled
 * C23681 — Product with no same-category siblings shows an empty related section
 * C23682 — Switching to Default mode disables custom settings fields in the admin UI
 * C23683 — Switching to Disable mode disables all plugin settings fields in the admin UI
 *
 * Test data notes:
 *   beanies (id:81) — category:26 has 4 category siblings (82,85,86,87)
 *                     + tag "women" adds 3 peers (83,86,88); union = 6 unique related products.
 *                     Setting crp_number=4 limits the widget to 4 of those 6.
 *   Sweater (id:61) — only product in Sweater category (id:17); no siblings → empty section.
 *   Shoes   (id:70) — Accessories (id:19); in-stock siblings include Hat(78); used for cart tests.
 */

import { test, expect } from '../testUtils/fixtures';
import assertion from '../testUtils/assertions';
import testData from '../testUtils/testData';

test.describe('Gap Coverage', () => {
  test.afterEach(async ({ settings, storefront }) => {
    // Navigate back to settings in case a test left the page on storefront/cart
    await settings.navigateToSettings();
    // Reset all settings that gap tests may have changed
    await settings.selectWorkingMode('custom');
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.setNumberOfProducts(testData.defaults.numberOfProducts);
    await settings.setProductsPerPage(3, 2, 1);
    await settings.toggleExcludeOutOfStock(false);
    await settings.toggleExcludeBackorder(false);
    await settings.toggleCartDisplay(false);
    await settings.saveSettings();
    // Clear any cart items left by tests that call addToCart()
    await storefront.clearCart();
  });

  // C23675 — Verify "Number of products to display" correctly limits the frontend widget count
  test('C23675 — Number of products limit restricts the widget to the configured count', async ({ settings, storefront }) => {
    // beanies (id:81) with both category AND tag produces 6 unique related products.
    // Setting crp_number=4 (minimum allowed) should render exactly 4 on the frontend.
    await settings.setDisplayRelatedBy({ category: true, tag: true });
    await settings.setNumberOfProducts(4);
    // Desktop per-page=3: count(4) > 3 → slider is enabled (count check passes)
    await settings.setProductsPerPage(3, 2, 1);
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);

    await storefront.navigateToProduct(testData.products.beaniesProduct.id);
    await assertion.relatedSectionVisible(storefront.page);
    // Expected: exactly 4 products rendered in the widget (limited from 6 available)
    await assertion.relatedProductCount(storefront.page, 4);
  });

  // C23676 — Verify Default mode shows WooCommerce native related products on the storefront
  // C5502 covers the admin warning and radio persistence; this covers the missing frontend check.
  test('C23676 — Default working mode shows WooCommerce native related products on the storefront', async ({ settings, storefront }) => {
    // Step 1: Switch to Default working mode
    await settings.selectWorkingMode('default');
    // Step 2: Save
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    await assertion.settingsWorkingModeIs(settings.page, 'default');
    // Step 3: Visit a product page — WC's native related products query should fire
    await storefront.navigateToProduct(testData.products.productA.id);
    // Expected: related section is visible and contains products (WC finds Accessories siblings)
    await assertion.relatedSectionVisible(storefront.page);
  });

  // C23677 — Verify Disable mode hides the cart widget even when "Show in cart" is enabled
  // C5503 only checks the single-product page; this covers the cart page gap.
  test('C23677 — Disable mode hides the cart widget even when cart display is enabled', async ({ settings, storefront }) => {
    // Ensure clean cart before the test (guards against accumulated items from other spec files).
    await storefront.clearCart();
    // Step 1: Enable the cart widget
    await settings.toggleCartDisplay(true);
    // Step 2: Switch to Disable working mode
    await settings.selectWorkingMode('disable');
    // Step 3: Save
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 4: Add a product to cart and visit the cart page
    await storefront.addToCart(testData.products.productA.id); // Shoes (instock)
    await storefront.navigateToCart();
    // Expected: cart widget section exists (wt-cart.php always outputs the shell when
    // global_related_by is non-empty) but is empty — no heading, no product cards.
    // wt-cart.php only renders products when working_mode === 'custom'; disable mode
    // skips that entire block, leaving the section as an invisible empty wrapper.
    await assertion.cartRelatedSectionDisabled(storefront.page);
  });

  // C23678 — Verify the cart widget shows products from the same category as cart items
  // C5504 only verifies that *some* products appear; this checks category-filter correctness.
  test('C23678 — Cart widget shows same-category products and excludes cross-category ones', async ({ settings, storefront }) => {
    // Clear any accumulated cart items first so the widget only sees Shoes.
    await storefront.clearCart();
    // Step 1: Enable cart widget with category filter only
    await settings.toggleCartDisplay(true);
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    // Step 2: Save
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3: Add Shoes (Accessories, id:70) to cart and view cart
    await storefront.addToCart(testData.products.productA.id);
    await storefront.navigateToCart();
    await assertion.cartRelatedSectionVisible(storefront.page);
    // Expected: Hat (Accessories — same category) appears in cart widget.
    // Use cartProductInRelated (scoped to wt-related-products-cart) rather than
    // productInRelated so we never accidentally read the product-page section.
    await assertion.cartProductInRelated(storefront.page, testData.products.productB.name); // Hat
    // Expected: Blouse (Shirts — different category) does NOT appear
    await assertion.cartProductNotInRelated(storefront.page, testData.products.productC.name); // Blouse
  });

  // C23679 — Verify the cart widget excludes out-of-stock products when exclusion is enabled
  // Stock exclusion is tested on the product page (C6625/C6626); the cart template has the same
  // exclusion logic — this closes that gap.
  test('C23679 — Cart widget excludes out-of-stock products when exclusion is enabled', async ({ settings, storefront }) => {
    // Clear any accumulated cart items first.
    await storefront.clearCart();
    // Step 1: Enable cart widget + category filter + OOS exclusion
    await settings.toggleCartDisplay(true);
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.toggleExcludeOutOfStock(true);
    // Step 2: Save
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3: Add Shoes (Accessories) to cart; "red" (OOS, id:85) is an Accessories sibling
    await storefront.addToCart(testData.products.productA.id);
    await storefront.navigateToCart();
    await assertion.cartRelatedSectionVisible(storefront.page);
    // Expected: "red" (outofstock) is excluded from the cart widget
    await assertion.cartProductNotInRelated(storefront.page, testData.products.outOfStock.name); // red
    // Expected: Hat (instock) is still visible
    await assertion.cartProductInRelated(storefront.page, testData.products.productB.name); // Hat
  });

  // C23680 — Verify the cart widget excludes backorder products when exclusion is enabled
  test('C23680 — Cart widget excludes backorder products when exclusion is enabled', async ({ settings, storefront }) => {
    // Clear any accumulated cart items first.
    await storefront.clearCart();
    // Step 1: Enable cart widget + category filter + backorder exclusion
    await settings.toggleCartDisplay(true);
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.toggleExcludeBackorder(true);
    // Step 2: Save
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);
    // Step 3: Add Shoes; "Socks" (onbackorder, id:68) is an Accessories sibling
    await storefront.addToCart(testData.products.productA.id);
    await storefront.navigateToCart();
    await assertion.cartRelatedSectionVisible(storefront.page);
    // Expected: "Socks" (onbackorder) is excluded from the cart widget
    await assertion.cartProductNotInRelated(storefront.page, testData.products.backorder.name); // Socks
    // Expected: Hat (instock) is still visible
    await assertion.cartProductInRelated(storefront.page, testData.products.productB.name); // Hat
  });

  // C23681 — Verify that a product with no same-category siblings renders an empty related section
  test('C23681 — Product with no same-category siblings shows an empty hidden related section', async ({ settings, storefront }) => {
    // Sweater (id:61) is the only product in the Sweater category (id:17).
    // With same-category filter, the pool is empty after excluding the current product.
    await settings.setDisplayRelatedBy({ category: true, tag: false });
    await settings.saveSettings();
    await assertion.settingsSaved(settings.page);

    await storefront.navigateToProduct(testData.products.sweater.id);
    // Expected: section renders as an empty shell (opacity:0) with no heading or product items.
    // relatedSectionDisabled() checks: no li.product, no h2 heading, section is hidden (opacity:0).
    await assertion.relatedSectionDisabled(storefront.page);
  });

  // C23682 — Verify Default mode disables custom settings fields in the admin
  // The plugin's disallow_options_by_working_mode() JS adds disabled=true to .mode-default-disallow
  // fieldsets when the Default radio is selected. This is never tested by existing specs.
  test('C23682 — Switching to Default mode disables custom settings fields in the admin', async ({ settings }) => {
    const sliderCheckbox = settings.page.locator('#custom_related_products_slider');
    const sortBySelect  = settings.page.locator('#custom_related_products_crp_order_by');
    const cartCheckbox  = settings.page.locator('#custom_related_products_cart_working_mode');

    // Step 1: Switch to Default — JS fires immediately on radio change (no save needed)
    await settings.selectWorkingMode('default');
    // Expected: .mode-default-disallow inputs are disabled
    await expect(sliderCheckbox).toBeDisabled();
    await expect(sortBySelect).toBeDisabled();
    await expect(cartCheckbox).toBeDisabled();

    // Step 2: Switch back to Custom — fields must be re-enabled
    await settings.selectWorkingMode('custom');
    await expect(sliderCheckbox).toBeEnabled();
    await expect(sortBySelect).toBeEnabled();
    await expect(cartCheckbox).toBeEnabled();
  });

  // C23683 — Verify Disable mode disables ALL plugin settings fields in the admin
  // add_disable_mode_restrictions() disables every .crp-tr-field fieldset, including fields
  // that are NOT in mode-default-disallow (e.g. the title input).
  test('C23683 — Switching to Disable mode disables all plugin settings fields in the admin', async ({ settings }) => {
    const sliderCheckbox = settings.page.locator('#custom_related_products_slider');
    const titleInput     = settings.page.locator('#custom_related_products_crp_title');
    const sortBySelect   = settings.page.locator('#custom_related_products_crp_order_by');

    // Step 1: Switch to Disable — JS fires immediately
    await settings.selectWorkingMode('disable');
    // Expected: ALL .crp-tr-field fieldset inputs are disabled (broader than Default mode)
    await expect(sliderCheckbox).toBeDisabled();
    await expect(titleInput).toBeDisabled();
    await expect(sortBySelect).toBeDisabled();

    // Step 2: Switch back to Custom — all fields re-enabled
    await settings.selectWorkingMode('custom');
    await expect(sliderCheckbox).toBeEnabled();
    await expect(titleInput).toBeEnabled();
    await expect(sortBySelect).toBeEnabled();
  });
});
