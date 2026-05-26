import type { Page } from '@playwright/test';
import locators from '../testUtils/locators';

/**
 * Shared parent for all page objects. Concrete POs: FULLCAPS class name, extend BasePage.
 * Add methods here when the same action repeats across POs; always use `locators` keys from `locators.ts`.
 */
export default abstract class BasePage {
  constructor(readonly page: Page) {}

  async navigate(
    url: string,
    options?: {
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle';
      /** Avoid hanging until test timeout if `load` never fires (hanging network requests) */
      timeout?: number;
    },
  ): Promise<void> {
    await this.page.goto(url, {
      waitUntil: options?.waitUntil ?? 'load',
      timeout: options?.timeout ?? 90_000,
    });
  }

  async reload(
    options?: { waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' },
  ): Promise<void> {
    await this.page.reload({
      waitUntil: options?.waitUntil ?? 'load',
    });
  }

  async waitForLoadState(
    state: 'load' | 'domcontentloaded' | 'networkidle' = 'load',
  ): Promise<void> {
    await this.page.waitForLoadState(state);
  }

  async goBack(): Promise<void> {
    await this.page.goBack();
    await this.waitForLoadState();
  }

  /**
   * Shared save/publish for WP admin screens that use `#publish`.
   * Uses `locators.shared.primarySave`. For screens with a different save control,
   * add a second method here once two or more POs share it.
   */
  async saveChanges(): Promise<void> {
    await this.page.locator(locators.shared.primarySave).click();
    await this.page.waitForLoadState('load', { timeout: 90_000 });
  }

  /**
   * Selects an option inside a Select2 widget.
   * Opens the Select2 dropdown on the given native select, types the search term,
   * waits for the result and clicks it.
   *
   * @param nativeSelectSelector  CSS selector of the underlying <select> element
   * @param searchTerm            Text to type into the Select2 search box
   * @param optionText            Visible option text to click (defaults to searchTerm)
   */
  async selectSelect2Option(
    nativeSelectSelector: string,
    searchTerm: string,
    optionText?: string,
  ): Promise<void> {
    // Open the Select2 dropdown by clicking the Select2 container next to the native select
    const select2Container = this.page.locator(nativeSelectSelector).locator('xpath=following-sibling::span[contains(@class,"select2")]');
    await select2Container.click();

    // Multi-select Select2 (including WC product search) keeps its search field
    // inline inside the selection container — NOT inside .select2-dropdown.
    // Scope the search input to this specific container to avoid cross-field interference.
    const searchInput = select2Container.locator('.select2-search--inline .select2-search__field');
    await searchInput.waitFor({ state: 'visible', timeout: 5000 });
    // Use pressSequentially so Select2's keyup listeners fire and trigger AJAX search
    await searchInput.pressSequentially(searchTerm, { delay: 50 });

    const match = optionText ?? searchTerm;
    const option = this.page
      .locator(locators.settings.select2Option)
      .filter({ hasText: match })
      .first();
    await option.waitFor({ state: 'visible', timeout: 30000 });
    await option.click();

    // Give Select2 a moment to process the click and update the native <select>
    await this.page.waitForTimeout(300);
  }

  /**
   * Clears all selected options from a Select2 multi-select.
   * Uses jQuery `.val(null).trigger('change')` so Select2's UI and the underlying
   * native <select> are both cleared synchronously, regardless of whether the
   * Select2 choice badges have finished rendering in the DOM.
   * Returns true if at least one option was selected before clearing.
   */
  async clearSelect2Selection(nativeSelectSelector: string): Promise<boolean> {
    const count = await this.page.evaluate((selector) => {
      const el = document.querySelector(selector) as HTMLSelectElement | null;
      return el ? el.selectedOptions.length : 0;
    }, nativeSelectSelector);
    if (count === 0) return false;
    await this.page.evaluate((selector) => {
      const win = window as any;
      if (win.jQuery) {
        win.jQuery(selector).val(null).trigger('change');
      }
    }, nativeSelectSelector);
    return true;
  }
}
