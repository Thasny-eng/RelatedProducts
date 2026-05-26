import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Linked Products tab: the "switch to Custom working mode" notice (class-custom-related-products-admin.php).
 * - Not English-specific: do not use "Please select" (translated admin).
 * - Prefer the settings link: `admin.php?page=wt-woocommerce-related-products`
 * - Fallback: inline `style` containing `fcf8e3` (php uses `#fcf8e3`).
 */
function linkedProductWorkingModeNoticeInPanel(page: Page): Locator {
  const root = page.locator('#linked_product_data');
  return root
    .locator('p:has(a[href*="page=wt-woocommerce"])')
    .or(root.locator('p[style*="fcf8e3"]'));
}

/**
 * Assertion helpers for the Related Products plugin tests.
 * All expect() calls live here — never in specs or page objects.
 */
const assertion = {

  /** Assert the WP settings-updated notice is visible */
  async settingsSaved(page: Page): Promise<void> {
    await expect(
      page.locator(
        '#setting-error-settings_updated, .wrap .notice-success, .wrap p:has-text("Settings saved")',
      ).first(),
    ).toBeVisible();
  },

  /**
   * Assert the related products block is ready and shows at least one product.
   * The template only outputs the heading and list when the query returns products; with
   * product-level overrides or empty pools, the outer section can exist with no h2/li.
   * The block also starts at `opacity: 0` until the slider JS fades it in.
   */
  async relatedSectionVisible(page: Page): Promise<void> {
    await expect(
      page.locator('section.wt-related-products .products li.product').first(),
    ).toBeAttached({ timeout: 60_000 });
    await page.waitForFunction(
      () => {
        const s = document.querySelector('section.wt-related-products');
        if (!s) {
          return false;
        }
        return parseFloat(getComputedStyle(s).opacity) >= 0.99;
      },
      { timeout: 60_000 },
    );
    await expect(
      page.locator('section.wt-related-products .products li.product').first(),
    ).toBeVisible({ timeout: 60_000 });
  },

  /** Assert the related products section is completely absent from the DOM */
  async relatedSectionAbsent(page: Page): Promise<void> {
    await expect(page.locator('section.wt-related-products')).toHaveCount(0);
  },

  /**
   * Assert the related products section exists but contains no product items.
   * Use this for hide-rule tests: the plugin always renders the <section> wrapper
   * but the hide rule prevents any <li.product> items from being rendered inside.
   */
  async relatedProductsHidden(page: Page): Promise<void> {
    const items = page.locator('section.wt-related-products .products li.product');
    await expect(items).toHaveCount(0);
  },

  /**
   * Assert disable working mode on the product page: no cards, heading, or visible block.
   * related.php still outputs an empty section.wt-related-products shell (opacity 0) when
   * global_related_by is set — use this instead of relatedSectionAbsent for C5503.
   */
  async relatedSectionDisabled(page: Page): Promise<void> {
    await this.relatedProductsHidden(page);
    await expect(page.locator('section.wt-related-products h2.wt-crp-heading')).toHaveCount(0);
    await expect(page.locator('section.wt-related-products')).toBeHidden();
  },

  /** Assert heading text matches expected value (trims whitespace) */
  async relatedHeadingText(page: Page, expectedText: string): Promise<void> {
    const heading = page.locator('h2.wt-crp-heading');
    await expect(heading).toBeVisible();
    await expect(heading).toContainText(expectedText);
  },

  /** Assert the related section contains exactly N product items */
  async relatedProductCount(page: Page, expected: number): Promise<void> {
    const items = page.locator('section.wt-related-products .products li.product');
    await expect(items).toHaveCount(expected);
  },

  /** Assert at least N product items appear in the related section */
  async relatedProductCountAtLeast(page: Page, min: number): Promise<void> {
    if (min > 0) {
      await assertion.relatedSectionVisible(page);
    }
    const items = page.locator('section.wt-related-products .products li.product');
    const count = await items.count();
    expect(count).toBeGreaterThanOrEqual(min);
  },

  /**
   * Assert a product name appears in the related list (one card in section.wt-related-products).
   * Resolves the whole card text so themes that omit `woocommerce-loop-product__title` or wrap
   * the title in links/blocks are still covered; waits for the block + fade-in first.
   */
  async productInRelated(page: Page, productName: string): Promise<void> {
    await assertion.relatedSectionVisible(page);
    const lower = productName.toLowerCase();
    const cards = page.locator('section.wt-related-products li.product');
    const n = await cards.count();
    const seen: string[] = [];
    for (let i = 0; i < n; i += 1) {
      const t = (await cards.nth(i).innerText()) ?? '';
      seen.push(t.trim().slice(0, 120));
      if (t.toLowerCase().includes(lower)) {
        return;
      }
    }
    expect(
      false,
      `Expected "${productName}" in a related product card. Snippets: ${seen.join(' | ')}`,
    ).toBe(true);
  },

  /**
   * Assert a product name does not appear in any related product card. Does not require a
   * non-empty section (0 cards is fine — e.g. after excluding an entire category).
   */
  async productNotInRelated(page: Page, productName: string): Promise<void> {
    const lower = productName.toLowerCase();
    const cards = page.locator('section.wt-related-products li.product');
    const n = await cards.count();
    for (let i = 0; i < n; i += 1) {
      const t = (await cards.nth(i).innerText()) ?? '';
      expect(
        t.toLowerCase().includes(lower),
        `Did not expect "${productName}" in a related card but found: ${t.slice(0, 200)}`,
      ).toBe(false);
    }
  },

  /** Assert the owl-carousel element exists (slider is rendered) */
  async sliderIsRendered(page: Page): Promise<void> {
    await expect(
      page.locator('section.wt-related-products .owl-carousel'),
    ).toBeVisible();
  },

  /** Assert no owl-carousel is present (grid layout) */
  async gridIsRendered(page: Page): Promise<void> {
    await expect(
      page.locator('section.wt-related-products .owl-carousel'),
    ).toHaveCount(0);
  },

  /**
   * Assert the cart page related products block is shown.
   * The section can start at opacity:0; waiting for the plugin heading becomes true once the fade/JS completes.
   */
  async cartRelatedSectionVisible(page: Page): Promise<void> {
    const section = page.locator('section.wt-related-products-cart');
    await expect(section).toHaveCount(1);
    await expect(section.locator('h2.wt-crp-heading').first()).toBeVisible({ timeout: 60_000 });
    await expect(
      section.locator('.products li.product').first(),
    ).toBeAttached({ timeout: 60_000 });
  },

  /** Assert the cart page has NO related products widget (checkbox off or working mode disable). */
  async cartRelatedSectionAbsent(page: Page): Promise<void> {
    await expect(page.locator('section.wt-related-products-cart')).toHaveCount(0);
    await expect(
      page.locator('section.wt-related-products-cart h2.wt-crp-heading'),
    ).toHaveCount(0);
  },

  /**
   * Assert the cart page widget is suppressed by working mode = disable.
   * wt-cart.php always outputs the section shell (outer `if` is true when global_related_by
   * is non-empty), but disable mode skips all inner content — no heading, no product cards,
   * section stays at opacity:0. Use this instead of cartRelatedSectionAbsent for disable mode.
   */
  async cartRelatedSectionDisabled(page: Page): Promise<void> {
    const section = page.locator('section.wt-related-products-cart');
    await expect(section).toHaveCount(1);
    await expect(section.locator('li.product')).toHaveCount(0);
    await expect(section.locator('h2.wt-crp-heading')).toHaveCount(0);
  },

  /**
   * Assert a product name appears in the cart widget.
   * Scoped to section.wt-related-products-cart so it never matches the product-page
   * section (wt-related-products) that may still be in the DOM after addToCart().
   * Call cartRelatedSectionVisible() before this.
   */
  async cartProductInRelated(page: Page, productName: string): Promise<void> {
    const lower = productName.toLowerCase();
    const cards = page.locator('section.wt-related-products-cart li.product');
    const n = await cards.count();
    const seen: string[] = [];
    for (let i = 0; i < n; i += 1) {
      const t = (await cards.nth(i).innerText()) ?? '';
      seen.push(t.trim().slice(0, 120));
      if (t.toLowerCase().includes(lower)) {
        return;
      }
    }
    expect(
      false,
      `Expected "${productName}" in a cart related product card. Snippets: ${seen.join(' | ')}`,
    ).toBe(true);
  },

  /**
   * Assert a product name does NOT appear in the cart widget.
   * Scoped to section.wt-related-products-cart.
   * Zero cards (empty widget) also satisfies this assertion.
   */
  async cartProductNotInRelated(page: Page, productName: string): Promise<void> {
    const lower = productName.toLowerCase();
    const cards = page.locator('section.wt-related-products-cart li.product');
    const n = await cards.count();
    for (let i = 0; i < n; i += 1) {
      const t = (await cards.nth(i).innerText()) ?? '';
      expect(
        t.toLowerCase().includes(lower),
        `Did not expect "${productName}" in a cart related card but found: ${t.slice(0, 200)}`,
      ).toBe(false);
    }
  },

  /** Assert the WP post-updated notice is visible after saving a product */
  async productSaved(page: Page): Promise<void> {
    await expect(page.locator('#message.updated')).toBeVisible();
  },

  /**
   * Assert that product names appear in ascending price order.
   * Reads data-price attributes or aria-label for price comparison.
   * Falls back to checking that the first product price <= last product price.
   */
  async sortedByPriceAscending(firstItemLocator: Locator, lastItemLocator: Locator): Promise<void> {
    const getPrice = async (loc: Locator): Promise<number> => {
      const priceText = await loc.locator('.price .amount').first().textContent() ?? '0';
      return parseFloat(priceText.replace(/[^0-9.]/g, ''));
    };
    const firstPrice = await getPrice(firstItemLocator);
    const lastPrice = await getPrice(lastItemLocator);
    expect(firstPrice).toBeLessThanOrEqual(lastPrice);
  },

  /** Assert first product price >= last (descending order) */
  async sortedByPriceDescending(firstItemLocator: Locator, lastItemLocator: Locator): Promise<void> {
    const getPrice = async (loc: Locator): Promise<number> => {
      const priceText = await loc.locator('.price .amount').first().textContent() ?? '0';
      return parseFloat(priceText.replace(/[^0-9.]/g, ''));
    };
    const firstPrice = await getPrice(firstItemLocator);
    const lastPrice = await getPrice(lastItemLocator);
    expect(firstPrice).toBeGreaterThanOrEqual(lastPrice);
  },

  /** Assert two ordered lists of product names are NOT identical (random sort changes order) */
  async ordersDiffer(firstOrder: string[], secondOrder: string[]): Promise<void> {
    const same = firstOrder.join(',') === secondOrder.join(',');
    expect(same, 'Expected random sort to produce different order on reload').toBe(false);
  },

  /** Assert a visible count of active owl items matches expected columns */
  async activeSliderColumns(page: Page, expected: number): Promise<void> {
    const activeItems = page.locator('.owl-item.active');
    await expect(activeItems).toHaveCount(expected);
  },

  /** Assert no product name appears more than once in the related section */
  async noDuplicateProductNames(page: Page): Promise<void> {
    const titles = page.locator(
      'section.wt-related-products .woocommerce-loop-product__title',
    );
    const names = await titles.allTextContents();
    const normalized = names.map((n) => n.trim().toLowerCase());
    const unique = new Set(normalized);
    expect(
      unique.size,
      `Expected no duplicate product names. Found: ${names.join(', ')}`,
    ).toBe(normalized.length);
  },

  /**
   * Assert the mode warning notice IS visible in the linked-products meta box.
   * Rendered when working mode is not 'custom'.
   */
  async linkedProductsModeWarningVisible(page: Page): Promise<void> {
    await expect(linkedProductWorkingModeNoticeInPanel(page)).toBeVisible();
  },

  /**
   * Assert the mode warning notice is absent from the linked-products meta box.
   * Expected when working mode is 'custom'.
   */
  async linkedProductsModeWarningAbsent(page: Page): Promise<void> {
    await page.locator('#linked_product_data').waitFor({ state: 'visible', timeout: 30_000 });
    await expect(linkedProductWorkingModeNoticeInPanel(page)).toHaveCount(0);
  },

  /**
   * Assert plugin-injected slider CSS applies max-width for the given percentage.
   * Width is output in wp_footer via class-custom-related-products-public.php as
   * `.wt-related-products { max-width: NN% !important; }`, not as .carousel-wrap inline style.
   */
  async sliderWidthIncludes(page: Page, expectedPercent: string): Promise<void> {
    await expect(page.locator('section.wt-related-products').first()).toBeVisible();
    const html = await page.content();
    const compact = html.replace(/\s+/g, ' ');
    expect(
      compact.includes(`max-width: ${expectedPercent}%`) ||
        compact.includes(`max-width:${expectedPercent}%`),
      `Expected page HTML to include slider max-width ${expectedPercent}% (from injected CSS)`,
    ).toBe(true);
  },

  /**
   * Assert the override-theme compatibility alert IS visible.
   * The JS shows .crp-overide-theme .crp-alert when override is disabled.
   */
  async overrideThemeAlertVisible(page: Page): Promise<void> {
    await expect(page.locator('.crp-overide-theme .crp-alert')).toBeVisible();
  },

  /**
   * Assert the override-theme compatibility alert is NOT visible.
   * Expected when override is enabled (the JS hides the alert).
   */
  async overrideThemeAlertAbsent(page: Page): Promise<void> {
    await expect(page.locator('.crp-overide-theme .crp-alert')).not.toBeVisible();
  },

  /** Assert the working mode radio for the given mode is selected */
  async settingsWorkingModeIs(
    page: Page,
    mode: 'custom' | 'default' | 'disable',
  ): Promise<void> {
    const radioMap = {
      custom: '#custom_related_products_custom',
      default: '#custom_related_products_default',
      disable: '#custom_related_products_disable_rp',
    };
    await expect(page.locator(radioMap[mode])).toBeChecked();
  },

  /** Assert the slider checkbox matches the expected state */
  async settingsSliderIs(page: Page, enabled: boolean): Promise<void> {
    const checkbox = page.locator('#custom_related_products_slider');
    if (enabled) {
      await expect(checkbox).toBeChecked();
    } else {
      await expect(checkbox).not.toBeChecked();
    }
  },

  /** Assert the cart display checkbox matches the expected state */
  async settingsCartDisplayIs(page: Page, enabled: boolean): Promise<void> {
    const checkbox = page.locator('#custom_related_products_cart_working_mode');
    if (enabled) {
      await expect(checkbox).toBeChecked();
    } else {
      await expect(checkbox).not.toBeChecked();
    }
  },

  /** Assert the sort order dropdown has the expected value */
  async settingsSortOrderIs(page: Page, expected: string): Promise<void> {
    await expect(page.locator('#custom_related_products_crp_order')).toHaveValue(expected);
  },

  /** Assert the number-of-products input has the expected value */
  async settingsNumberOfProductsIs(page: Page, expected: number): Promise<void> {
    await expect(
      page.locator('#custom_related_products_crp_number'),
    ).toHaveValue(String(expected));
  },
};

export default assertion;
