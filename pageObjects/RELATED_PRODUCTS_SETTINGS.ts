import type { Page } from '@playwright/test';
import BasePage from './basePage';
import locators from '../testUtils/locators';
import testData from '../testUtils/testData';

type WorkingMode = 'custom' | 'default' | 'disable';
type SortByOption = 'rand' | 'popularity' | 'price' | 'rating' | 'relevance' | 'title' | 'date' | 'name' | 'modified';
type SortOrder = 'ASC' | 'DESC';

export default class RELATED_PRODUCTS_SETTINGS extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /** Navigate to the plugin settings page */
  async navigateToSettings(): Promise<void> {
    await this.navigate(testData.url.settingsPage);
    // Use 'load' (not 'domcontentloaded') so jQuery and Select2 have fully
    // initialized before any Select2 interaction (e.g. clearHiddenCategories).
    await this.waitForLoadState('load');
  }

  /**
   * Select a working mode via radio button.
   * Mode values: 'custom' | 'default' | 'disable'
   */
  async selectWorkingMode(mode: WorkingMode): Promise<void> {
    const radioMap: Record<WorkingMode, string> = {
      custom: locators.settings.workingModeCustom,
      default: locators.settings.workingModeDefault,
      disable: locators.settings.workingModeDisable,
    };
    await this.page.locator(radioMap[mode]).check();
  }

  /**
   * Enable or disable the cart-page related products widget.
   * When enabled, the checkbox value "cart_mode" is submitted.
   */
  async toggleCartDisplay(enable: boolean): Promise<void> {
    const checkbox = this.page.locator(locators.settings.cartModeCheckbox);
    if (enable) {
      await checkbox.check();
    } else {
      await checkbox.uncheck();
    }
  }

  /**
   * Enable or disable the slider.
   * When enabled, the checkbox value "enable" is submitted.
   */
  async toggleSlider(enable: boolean): Promise<void> {
    const checkbox = this.page.locator(locators.settings.sliderCheckbox);
    if (enable) {
      await checkbox.check();
    } else {
      await checkbox.uncheck();
    }
  }

  /**
   * Set the slider width percentage (valid range: 50–150).
   */
  async setSliderWidth(percent: number): Promise<void> {
    await this.page.locator(locators.settings.sliderWidth).fill(String(percent));
  }

  /**
   * Set the number of products shown per page in the slider.
   * These inputs are named custom_related_products_crp_banner_product_width[].
   */
  async setProductsPerPage(desktop: number, tablet: number, mobile: number): Promise<void> {
    await this.page.locator(locators.settings.perPageDesktop).fill(String(desktop));
    await this.page.locator(locators.settings.perPageTablet).fill(String(tablet));
    await this.page.locator(locators.settings.perPageMobile).fill(String(mobile));
  }

  /**
   * Set the total number of related products to fetch.
   * Plugin minimum is 4 (enforced by sanitize_number callback).
   */
  async setNumberOfProducts(count: number): Promise<void> {
    await this.page.locator(locators.settings.numberOfProducts).fill(String(count));
  }

  /**
   * Set number-of-products below the HTML min so the value reaches PHP sanitize_number.
   * The admin input may declare min="4", which blocks normal fill/submit for values like 3.
   */
  async setNumberOfProductsBelowMinimum(count: number): Promise<void> {
    const input = this.page.locator(locators.settings.numberOfProducts);
    await input.evaluate((el, value) => {
      const field = el as HTMLInputElement;
      field.removeAttribute('min');
      field.value = String(value);
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }, count);
  }

  /**
   * Set the heading/title displayed above related products on the storefront.
   */
  async setTitle(title: string): Promise<void> {
    await this.page.locator(locators.settings.titleInput).fill(title);
  }

  /**
   * Configure which taxonomy the plugin uses to find related products globally.
   * At least one must be selected; the plugin defaults to category if both are cleared.
   */
  async setDisplayRelatedBy(options: { category: boolean; tag: boolean }): Promise<void> {
    const catCheckbox = this.page.locator(locators.settings.relatedByCategoryCheckbox);
    const tagCheckbox = this.page.locator(locators.settings.relatedByTagCheckbox);

    if (options.category) {
      await catCheckbox.check();
    } else {
      await catCheckbox.uncheck();
    }
    if (options.tag) {
      await tagCheckbox.check();
    } else {
      await tagCheckbox.uncheck();
    }
  }

  /**
   * Select a sort-by criterion from the dropdown.
   * Values match the <option value="..."> in the PHP callback.
   */
  async setSortBy(option: SortByOption): Promise<void> {
    // Sort fields may sit in a collapsed/accordion row — force avoids visibility stalls.
    await this.page
      .locator(locators.settings.sortBySelect)
      .selectOption(option, { force: true });
  }

  /**
   * Set sort direction (ASC ascending or DESC descending).
   */
  async setSortOrder(order: SortOrder): Promise<void> {
    await this.page
      .locator(locators.settings.sortOrderSelect)
      .selectOption(order, { force: true });
  }

  /**
   * Enable or disable the "exclude out-of-stock" checkbox.
   * Checkbox value is "exclude_os".
   */
  async toggleExcludeOutOfStock(enable: boolean): Promise<void> {
    const checkbox = this.page.locator(locators.settings.excludeOutOfStockCheckbox);
    if (enable) {
      await checkbox.check();
    } else {
      await checkbox.uncheck();
    }
  }

  /**
   * Enable or disable the custom slider arrow (chevron SVG icons).
   * When enabled, owl-carousel nav uses img.slider_arrow instead of dashicons.
   */
  async toggleCustomSliderArrow(enable: boolean): Promise<void> {
    const checkbox = this.page.locator(locators.settings.customSliderArrowCheckbox);
    if (enable) {
      await checkbox.check();
    } else {
      await checkbox.uncheck();
    }
  }

  /**
   * Enable or disable the "exclude backorder" checkbox.
   * Checkbox value is "rp_exclude_backorder".
   */
  async toggleExcludeBackorder(enable: boolean): Promise<void> {
    const checkbox = this.page.locator(locators.settings.excludeBackorderCheckbox);
    if (enable) {
      await checkbox.check();
    } else {
      await checkbox.uncheck();
    }
  }

  /**
   * Add a category to the "Hide related products for categories" Select2.
   * @param categoryName  Text visible in the Select2 search results
   */
  async addHiddenCategory(categoryName: string): Promise<void> {
    await this.selectSelect2Option(
      locators.settings.excludeWidgetCategorySelect,
      categoryName,
    );
  }

  /**
   * Remove all categories from the "Hide for categories" Select2 widget.
   */
  async clearHiddenCategories(): Promise<void> {
    await this.clearSelect2Selection(locators.settings.excludeWidgetCategorySelect);
  }

  /**
   * Add a product to the "Hide related products for products" Select2.
   */
  async addHiddenProduct(productName: string): Promise<void> {
    await this.selectSelect2Option(
      locators.settings.excludeWidgetProductSelect,
      productName,
    );
  }

  /**
   * Remove all products from the "Hide for products" Select2 widget.
   */
  async clearHiddenProducts(): Promise<void> {
    await this.clearSelect2Selection(locators.settings.excludeWidgetProductSelect);
  }

  /**
   * Submit the settings form by clicking the WP submit button.
   * Waits for the page to reload after save.
   */
  async saveSettings(): Promise<void> {
    await this.saveChanges();
  }

  /**
   * Returns the text of the WP settings-updated notice.
   * The notice is shown after successful save: "Settings saved."
   */
  async getSuccessMessage(): Promise<string> {
    const notice = this.page.locator(locators.shared.settingsUpdatedNotice);
    await notice.waitFor({ state: 'visible' });
    return (await notice.textContent()) ?? '';
  }

  /**
   * Returns true when the WP settings-updated notice is visible.
   */
  async verifySettingsSaved(): Promise<boolean> {
    const notice = this.page.locator(locators.shared.settingsUpdatedNotice).first();
    await notice.waitFor({ state: 'visible', timeout: 10_000 });
    return notice.isVisible();
  }

  /**
   * Read the current working mode by checking which radio is selected.
   */
  async getCurrentWorkingMode(): Promise<WorkingMode> {
    if (await this.page.locator(locators.settings.workingModeCustom).isChecked()) return 'custom';
    if (await this.page.locator(locators.settings.workingModeDefault).isChecked()) return 'default';
    return 'disable';
  }

  /**
   * Check whether the slider checkbox is currently checked.
   */
  async isSliderEnabled(): Promise<boolean> {
    return this.page.locator(locators.settings.sliderCheckbox).isChecked();
  }

  /**
   * Check whether the cart display checkbox is checked.
   */
  async isCartDisplayEnabled(): Promise<boolean> {
    return this.page.locator(locators.settings.cartModeCheckbox).isChecked();
  }

  /**
   * Expand the "Advanced" settings section if it is currently collapsed.
   * The section is hidden on page load by admin JS and must be clicked open
   * before interacting with any field inside it (e.g. Override theme).
   */
  async expandAdvancedSettings(): Promise<void> {
    const toggle = this.page.locator('.wt-crp-advanced-settings-toggle');
    const advancedTable = this.page.locator('.wt-crp-advanced-settings-toggle + table.form-table, .wt-crp-advanced-settings-toggle ~ table.form-table').first();
    const isVisible = await advancedTable.isVisible().catch(() => false);
    if (!isVisible) {
      await toggle.click();
      await advancedTable.waitFor({ state: 'visible', timeout: 5_000 });
    }
  }

  /**
   * Enable or disable the "Override theme template" checkbox.
   * Expands the advanced settings section first as it is collapsed by default.
   */
  async toggleOverrideTheme(enable: boolean): Promise<void> {
    await this.expandAdvancedSettings();
    const checkbox = this.page.locator(locators.settings.overrideThemeCheckbox);
    if (enable) {
      await checkbox.check();
    } else {
      await checkbox.uncheck();
    }
  }

  /**
   * Check whether the override theme checkbox is currently checked.
   * Expands the advanced settings section first.
   */
  async isOverrideThemeEnabled(): Promise<boolean> {
    await this.expandAdvancedSettings();
    return this.page.locator(locators.settings.overrideThemeCheckbox).isChecked();
  }

  /**
   * Read the current sort-by dropdown value.
   */
  async getSortBy(): Promise<string> {
    return this.page.locator(locators.settings.sortBySelect).inputValue();
  }

  /**
   * Read the current sort order dropdown value.
   */
  async getSortOrder(): Promise<string> {
    return this.page.locator(locators.settings.sortOrderSelect).inputValue();
  }

  /**
   * Read the current number-of-products input value.
   */
  async getNumberOfProducts(): Promise<string> {
    return this.page.locator(locators.settings.numberOfProducts).inputValue();
  }
}
