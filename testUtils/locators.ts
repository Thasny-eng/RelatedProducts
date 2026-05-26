/**
 * All selectors for the Related Products for WooCommerce plugin.
 * Single default export. Page objects import this; specs do NOT use raw selectors.
 *
 * Selectors are derived from actual plugin PHP source:
 *   - admin/class-custom-related-products-admin.php (input IDs, names, option_name = 'custom_related_products')
 *   - woocommerce/single-product/related.php (frontend classes)
 *   - woocommerce/cart/wt-cart.php (cart page)
 */

const locators = {
  /** Shared controls reused in BasePage */
  shared: {
    /** WP admin settings save button rendered by submit_button() */
    primarySave: '#submit',
    /** WP admin success notice after saving settings (core ID or plugin paragraph) */
    settingsUpdatedNotice:
      '#setting-error-settings_updated, .wrap .notice-success, .wrap p:has-text("Settings saved")',
    /** WP admin flash notice (any) */
    adminNotice: '.notice',
  },

  authentication: {
    usernameInput: '#user_login',
    passwordInput: '#user_pass',
    loginButton:   '#wp-submit',
    adminUserMenu: '#wp-admin-bar-my-account',
    logoutLink:    '#wp-admin-bar-logout a',
  },

  /**
   * Plugin settings page: /wp-admin/admin.php?page=wt-woocommerce-related-products
   * All input IDs follow the pattern: custom_related_products_<field>
   */
  settings: {
    /** Working mode radio buttons */
    workingModeCustom: '#custom_related_products_custom',
    workingModeDefault: '#custom_related_products_default',
    workingModeDisable: '#custom_related_products_disable_rp',

    /** Cart display checkbox — value="cart_mode" */
    cartModeCheckbox: '#custom_related_products_cart_working_mode',

    /** Slider checkbox — value="enable" */
    sliderCheckbox: '#custom_related_products_slider',

    /** Slider width number input */
    sliderWidth: '#custom_related_products_crp_banner_width',

    /** Products per page (slider view) */
    perPageDesktop: '#custom_related_products_crp_banner_product_width_desk',
    perPageTablet: '#custom_related_products_crp_banner_product_width_tab',
    perPageMobile: '#custom_related_products_crp_banner_product_width_mobile',

    /** Total number of products to fetch */
    numberOfProducts: '#custom_related_products_crp_number',

    /** Related products section title */
    titleInput: '#custom_related_products_crp_title',

    /** Display related by checkboxes */
    relatedByCategoryCheckbox: '#custom_related_products_category',
    relatedByTagCheckbox: '#custom_related_products_tag',

    /** Hide widget for categories (Select2 — interact via hidden select + Select2 API) */
    excludeWidgetCategorySelect: '#custom_related_products_crp_exclude_widget_category',

    /** Hide widget for products (Select2) */
    excludeWidgetProductSelect: '#custom_related_products_crp_exclude_widget_product',

    /** Sort by dropdown */
    sortBySelect: '#custom_related_products_crp_order_by',

    /** Sort order dropdown */
    sortOrderSelect: '#custom_related_products_crp_order',

    /** Exclude out-of-stock checkbox — value="exclude_os" */
    excludeOutOfStockCheckbox: '#custom_related_products_exclude_os',

    /** Exclude backorder checkbox — value="rp_exclude_backorder" */
    excludeBackorderCheckbox: '#custom_related_products_rp_exclude_backorder',

    /** Custom slider arrow checkbox — enables SVG chevron icons instead of dashicons */
    customSliderArrowCheckbox: '#custom_related_products_crp_custom_slider_arrow',

    /** Override theme template checkbox */
    overrideThemeCheckbox: '#custom_related_products_overide_theme_rp',

    /** Select2 search input (opened when clicking any Select2 field) */
    select2SearchInput: '.select2-search__field',

    /** Select2 dropdown option list */
    select2OptionsList: '.select2-results__options',

    /** Select2 option item (use .first() or .filter()) */
    select2Option: '.select2-results__option',
  },

  /**
   * Product edit page: /wp-admin/post.php?post=<id>&action=edit
   * Fields rendered by crp_select_related_products() in Linked Products tab
   */
  productEdit: {
    /** WooCommerce Linked Products tab link */
    linkedProductsTab: '.linked_product_options a',

    /** Custom related products select (multi-select WC product search) */
    relatedIdsSelect: '#crp_related_ids',

    /** Category search select (Select2) */
    relatedCatsSelect: '#crp_related_product_cats',

    /** Tag search select (Select2) */
    relatedTagsSelect: '#crp_related_product_tags',

    /** Attribute search select (Select2 with AJAX) */
    relatedAttrSelect: '#crp_related_product_attr',

    /** Exclude categories select (Select2) */
    excludeCatsSelect: '#crp_exclude_cats',

    /** Warning notice rendered in the linked-products panel when mode is not 'custom' */
    modeWarningNotice: '#linked_product_data p[style*="fcf8e3"]',

    /** WP product save/update button */
    saveProductButton: '#publish',

    /** Post updated notice — the non-inline success notice shown after product save */
    postUpdatedNotice: '.notice.notice-success:not(.inline)',
  },

  /**
   * Frontend storefront — single product page and cart page.
   * Class names from woocommerce/single-product/related.php
   */
  storefront: {
    /** Main related products section on product pages */
    relatedSection: 'section.wt-related-products',

    /** Related products heading rendered by plugin */
    relatedHeading: 'h2.wt-crp-heading',

    /** Product list items inside related section */
    relatedProductItems: 'section.wt-related-products .products li.product',

    /** Product name link inside a product card */
    productTitle: '.woocommerce-loop-product__title',

    /** Owl Carousel container (slider enabled) */
    owlCarousel: '.owl-carousel',

    /** Individual owl carousel item */
    owlItem: '.owl-item',

    /** Visible (active) owl items on current slide */
    owlActiveItems: '.owl-item.active',

    /** Add to cart button on product listing */
    addToCartButton: '.add_to_cart_button',

    /** Cart page related products section (includes product-page class for shared template) */
    cartRelatedSection: 'section.wt-related-products-cart',

    /** WooCommerce cart table (to confirm item was added) */
    cartTable: '.woocommerce-cart-form',

    /** Cart page notice confirming add to cart */
    addedToCartNotice: '.woocommerce-message',

    /** View cart link in notice */
    viewCartLink: '.woocommerce-message a.button',

    /** WooCommerce mini cart icon (theme dependent) */
    cartIcon: '.cart-contents',
  },
};

export default locators;
