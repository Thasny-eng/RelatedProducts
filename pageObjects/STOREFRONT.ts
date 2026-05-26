import type { Page, Locator } from '@playwright/test';
import BasePage from './basePage';
import locators from '../testUtils/locators';
import testData from '../testUtils/testData';

export default class STOREFRONT extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to a single product page by product ID.
   * WooCommerce products are accessible at /?p=<id> (redirects to permalink).
   */
  async navigateToProduct(productId: number): Promise<void> {
    // Use 'load' so the Owl Carousel JS (which toggles section visibility) has
    // fully executed before any assertions run. 'domcontentloaded' + a fixed
    // timeout is not reliable because the carousel init is async post-DOMReady.
    await this.navigate(`${testData.url.base}/?p=${productId}`, { waitUntil: 'load' });
  }

  /**
   * Navigate to the WooCommerce cart page.
   * Uses domcontentloaded — the cart page can keep slow third-party scripts open so waiting
   * for full `load` may not fire for a long time (and stall the entire test).
   */
  async navigateToCart(): Promise<void> {
    await this.navigate(testData.url.cartPath, { waitUntil: 'domcontentloaded' });
  }

  /** Add a product to the cart from its single-product page. */
  async addToCart(productId: number): Promise<void> {
    await this.navigateToProduct(productId);
    await this.page.locator('.single_add_to_cart_button').click();
    await this.waitForLoadState('load');
  }

  /**
   * Returns the related products <section> locator.
   */
  getRelatedProductsSection(): Locator {
    return this.page.locator(locators.storefront.relatedSection);
  }

  /**
   * Returns the heading text inside the related products section.
   */
  async getRelatedProductsTitle(): Promise<string> {
    const heading = this.page.locator(locators.storefront.relatedHeading);
    await heading.waitFor({ state: 'visible' });
    return (await heading.textContent()) ?? '';
  }

  /**
   * Returns the locator for all product items inside the related products section.
   */
  getRelatedProductItems(): Locator {
    return this.page.locator(locators.storefront.relatedProductItems);
  }

  /**
   * Returns true when the owl-carousel element exists inside the related section,
   * indicating the slider is active.
   */
  async isSliderEnabled(): Promise<boolean> {
    const carousel = this.page.locator(
      `${locators.storefront.relatedSection} ${locators.storefront.owlCarousel}`,
    );
    return carousel.isVisible();
  }

  /**
   * Count of items currently in the owl carousel (all items, not just visible ones).
   */
  async getSliderItemsCount(): Promise<number> {
    return this.page.locator(locators.storefront.owlItem).count();
  }

  /**
   * Count of actively visible owl carousel items in the current slide view.
   */
  async getVisibleSliderItemsCount(): Promise<number> {
    return this.page.locator(locators.storefront.owlActiveItems).count();
  }

  /**
   * Returns true when the related products section is present and visible in the DOM.
   */
  async isRelatedProductsSectionVisible(): Promise<boolean> {
    const section = this.page.locator(locators.storefront.relatedSection);
    return section.isVisible();
  }

  /**
   * Returns true when the related products section is completely absent from the DOM.
   * Used to assert disable mode.
   */
  async isRelatedProductsSectionAbsent(): Promise<boolean> {
    return (await this.page.locator(locators.storefront.relatedSection).count()) === 0;
  }

  /**
   * Returns an array of product names shown in the related products section.
   */
  async getRelatedProductNames(): Promise<string[]> {
    const items = this.page.locator(
      `${locators.storefront.relatedSection} ${locators.storefront.productTitle}`,
    );
    const count = await items.count();
    const names: string[] = [];
    for (let i = 0; i < count; i++) {
      const text = await items.nth(i).textContent();
      names.push(text?.trim() ?? '');
    }
    return names;
  }

  /**
   * Returns the computed width style of the related products carousel wrapper.
   * The plugin sets inline style="width: X%;" on the slider container.
   */
  async getSliderWidth(): Promise<string> {
    const wrapper = this.page.locator('.carousel-wrap').first();
    await wrapper.waitFor({ state: 'visible' });
    return (await wrapper.getAttribute('style')) ?? '';
  }

  /**
   * Returns the count of related product items displayed on the page.
   */
  async getRelatedProductCount(): Promise<number> {
    return this.getRelatedProductItems().count();
  }

  /**
   * Returns names of products currently shown in the related section
   * in DOM order (reflects sort order).
   */
  async getRelatedProductNamesInOrder(): Promise<string[]> {
    await this.page
      .locator(`${locators.storefront.relatedSection} ${locators.storefront.relatedHeading}`)
      .first()
      .waitFor({ state: 'visible', timeout: 60_000 });
    return this.getRelatedProductNames();
  }

  /**
   * Checks if the related products section on the current page is absent
   * (i.e., the plugin hid it for this page/category).
   */
  async relatedSectionIsHidden(): Promise<boolean> {
    const count = await this.page.locator(locators.storefront.relatedSection).count();
    return count === 0;
  }

  /**
   * Remove all items from the WooCommerce cart by repeatedly clicking the
   * row-level remove (×) links until none remain.
   * After each click, waits for the button to detach (WC may update via AJAX or redirect).
   */
  async clearCart(): Promise<void> {
    await this.navigateToCart();
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const removeButton = this.page.locator('.cart_item .remove').first();
      const count = await this.page.locator('.cart_item .remove').count();
      if (count === 0) break;
      await removeButton.click();
      // Wait for the row to disappear (handles both AJAX and full-page reload)
      await this.page.locator('.cart_item').first().waitFor({ state: 'detached', timeout: 10_000 })
        .catch(() => this.waitForLoadState('domcontentloaded'));
    }
  }
}
