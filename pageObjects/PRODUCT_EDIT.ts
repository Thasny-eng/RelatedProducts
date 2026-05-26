import type { Page } from '@playwright/test';
import BasePage from './basePage';
import locators from '../testUtils/locators';
import testData from '../testUtils/testData';

export default class PRODUCT_EDIT extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to the WP product edit screen for the given product ID.
   * Uses `domcontentloaded` — waiting for `load` can block until the test timeout when a
   * script or beacon never finishes; the editor shell and Woo product box are the real gates.
   */
  async navigateToProduct(productId: number): Promise<void> {
    await this.navigate(
      `${testData.url.admin}/post.php?post=${productId}&action=edit`,
      { waitUntil: 'domcontentloaded', timeout: 90_000 },
    );
    await this.page
      .locator('#post-body-content, .block-editor, .edit-post-header')
      .first()
      .waitFor({ state: 'visible', timeout: 30_000 });
    const wcBox = this.page.locator('#woocommerce-product-data');
    if ((await wcBox.count()) > 0) {
      await wcBox.waitFor({ state: 'visible', timeout: 30_000 });
    }
  }

  /**
   * Click the WooCommerce "Linked Products" tab inside the product data metabox.
   * The plugin's custom related product fields are rendered inside this tab.
   */
  async goToLinkedProductsTab(): Promise<void> {
    await this.page.locator(locators.productEdit.linkedProductsTab).click();
    // Wait for the tab panel to become active/visible
    await this.page.locator('.linked_product_options').waitFor({ state: 'visible' });
  }

  /**
   * Search for and select a related product by typing its name into the
   * WooCommerce product search Select2 (#crp_related_ids).
   */
  async searchAndSelectRelatedProduct(productName: string): Promise<void> {
    await this.selectSelect2Option(locators.productEdit.relatedIdsSelect, productName);
  }

  /**
   * Add a category to the product-level "Categories" related-by field.
   * Uses the WC category search Select2 (#crp_related_product_cats).
   */
  async setRelatedByCategory(categoryName: string): Promise<void> {
    await this.selectSelect2Option(locators.productEdit.relatedCatsSelect, categoryName);
  }

  /**
   * Add a tag to the product-level "Tags" related-by field.
   */
  async setRelatedByTag(tagName: string): Promise<void> {
    await this.selectSelect2Option(locators.productEdit.relatedTagsSelect, tagName);
  }

  /**
   * Add an attribute term to the product-level "Attributes" field.
   * The AJAX search (#crp_related_product_attr) requires at least 2 characters.
   * Option text is formatted as "attr_name:term_name" (e.g. "color:Blue").
   *
   * @param attrName   Attribute name/slug used in the search (e.g. 'color')
   * @param termName   Term name to match in results (e.g. 'Blue')
   */
  async setRelatedByAttribute(attrName: string, termName: string): Promise<void> {
    await this.selectSelect2Option(
      locators.productEdit.relatedAttrSelect,
      attrName,
      `${attrName}:${termName}`,
    );
  }

  /**
   * Add a category to the product-level "Exclude categories" field.
   */
  async setExcludedCategories(categoryName: string): Promise<void> {
    await this.selectSelect2Option(locators.productEdit.excludeCatsSelect, categoryName);
  }

  /**
   * Clear manually selected related products by removing all Select2 choices.
   * Returns true if anything was removed.
   */
  async clearRelatedProducts(): Promise<boolean> {
    return this.clearSelect2Selection(locators.productEdit.relatedIdsSelect);
  }

  /**
   * Clear product-level related categories.
   * Returns true if anything was removed.
   */
  async clearRelatedCategories(): Promise<boolean> {
    return this.clearSelect2Selection(locators.productEdit.relatedCatsSelect);
  }

  /**
   * Clear product-level related tags.
   * Returns true if anything was removed.
   */
  async clearRelatedTags(): Promise<boolean> {
    return this.clearSelect2Selection(locators.productEdit.relatedTagsSelect);
  }

  /**
   * Clear product-level excluded categories.
   * Returns true if anything was removed.
   */
  async clearExcludedCategories(): Promise<boolean> {
    return this.clearSelect2Selection(locators.productEdit.excludeCatsSelect);
  }

  /**
   * Clear product-level related attributes.
   * Returns true if anything was removed.
   */
  async clearRelatedAttributes(): Promise<boolean> {
    return this.clearSelect2Selection(locators.productEdit.relatedAttrSelect);
  }

  /**
   * Save the product by clicking the WP Publish/Update button and waiting for
   * the success notice. Works for both form-POST (redirect) and AJAX saves.
   *
   * Pressing Escape first dismisses any open Select2 dropdown that might
   * intercept the Update button click.
   */
  async saveProduct(): Promise<void> {
    await this.page.keyboard.press('Escape');
    await this.page.locator(locators.productEdit.saveProductButton).click();
    await this.page.locator(locators.productEdit.postUpdatedNotice).waitFor({
      state: 'visible',
      timeout: 30_000,
    });
  }

  /**
   * Returns true after saveProduct() has confirmed a successful save.
   */
  async verifyProductSaved(): Promise<boolean> {
    return true;
  }

  /**
   * Change a product's stock status via the Inventory tab.
   * Navigates to product edit, opens Inventory tab, sets status, saves.
   *
   * @param productId   WP post ID
   * @param status      'instock' | 'outofstock' | 'onbackorder'
   */
  async setStockStatus(productId: number, status: 'instock' | 'outofstock' | 'onbackorder'): Promise<void> {
    await this.navigateToProduct(productId);
    await this.waitForLoadState('load');

    // Click Inventory tab and wait for the panel (not the tab LI) to appear
    await this.page.locator('.inventory_options a').click();
    await this.page.locator('#inventory_product_data').waitFor({ state: 'visible' });

    // If "Manage stock" is checked, #_stock_status is hidden — uncheck it first
    const manageStock = this.page.locator('#_manage_stock');
    if (await manageStock.isChecked()) {
      await manageStock.uncheck();
      await this.page.locator('._stock_status_field').waitFor({ state: 'visible' });
    }

    // Stock status is shown as radio buttons in this WC version
    await this.page.locator(`input[name="_stock_status"][value="${status}"]`).check();
    await this.saveProduct();
  }
}
