/**
 * Central store for test data, constants, and configuration values.
 * Keep this file purely declarative — no logic, no async operations.
 * All env-specific values come from process.env, loaded by dotenv in playwright.config.ts.
 *
 * Product/category/tag IDs sourced directly from the local WooCommerce database:
 *   DB: local | socket: ~/Library/Application Support/Local/run/EPJ7LCpxs/mysql/mysqld.sock
 */

const baseUrl = process.env.WP_URL?.replace(/\/$/, '') || '';

const testData = {
  url: {
    base: baseUrl,
    admin: `${baseUrl}/wp-admin`,
    settingsPage: `${baseUrl}/wp-admin/admin.php?page=wt-woocommerce-related-products`,
    shopPage: `${baseUrl}/shop`,
    cartPath: `${baseUrl}/cart`,
  },
  credentials: {
    admin: {
      username: process.env.ADMIN_USER || '',
      password: process.env.ADMIN_PASS || '',
    },
  },

  /**
   * Real products from the local WooCommerce store.
   *
   * Accessories category (id:19) — 5 products — used as primary test group:
   *   ID 70  Shoes        price:18   instock
   *   ID 78  Hat          price:12   instock
   *   ID 68  Socks        price:100  onbackorder
   *   ID 85  red          price:100  outofstock
   *   ID 88  mango        price:200  instock
   *
   * Shirts category (id:18) — 4 products:
   *   ID 64  Blouse       price:NULL  instock
   *   ID 66  Shirt        price:18    instock
   *   ID 72  Shirt-Cream  price:25    instock
   *   ID 76  Shirt-Green  price:20    instock
   */
  products: {
    /**
     * productA — primary product we navigate to; belongs to Accessories (id:19).
     * Related products include Hat, Socks, red, mango (same category).
     */
    productA: {
      id: 70,
      name: 'Shoes',
      slug: 'shoes',
      categoryId: 19,
      categoryName: 'Accessories',
    },
    /**
     * productB — sibling of productA in Accessories (id:19).
     * Must appear in productA's related products when category mode is on.
     */
    productB: {
      id: 78,
      name: 'Hat',
      slug: 'hat',
      categoryId: 19,
      categoryName: 'Accessories',
    },
    /**
     * productC — different category (Shirts, id:18).
     * Used to verify cross-category isolation; should NOT appear in productA's
     * related list when only category mode is on.
     */
    productC: {
      id: 64,
      name: 'Blouse',
      slug: 'blouse',
      categoryId: 18,
      categoryName: 'Shirts',
    },
    /**
     * outOfStock — in Accessories (id:19), same category as productA.
     * Stock status: outofstock.
     * Should be excluded when "Exclude out of stock" setting is enabled.
     */
    outOfStock: {
      id: 85,
      name: 'red',
      slug: 'red',
      categoryId: 19,
      categoryName: 'Accessories',
    },
    /**
     * backorder — in Accessories (id:19), same category as productA.
     * Stock status: onbackorder.
     * Should be excluded when "Exclude Backorder" setting is enabled.
     */
    backorder: {
      id: 68,
      name: 'Socks',
      slug: 'socks',
      categoryId: 19,
      categoryName: 'Accessories',
    },
    /**
     * cheapProduct — cheapest product in Accessories (Hat, price:12).
     * Used to verify price ASC sort shows this first.
     */
    cheapProduct: {
      id: 78,
      name: 'Hat',
      price: 12,
    },
    /**
     * expensiveProduct — most expensive in Accessories (mango, price:200).
     * Used to verify price DESC sort shows this first.
     */
    expensiveProduct: {
      id: 88,
      name: 'mango',
      price: 200,
    },
    /**
     * beaniesProduct — product in "beanies" category (id:26), has tag "women".
     * Used for tag-based relation tests.
     * beanies category siblings: pink beanies(82), blue(84), red(85), yellow(86), white(87)
     */
    beaniesProduct: {
      id: 81,
      name: 'beanies',
      slug: 'beanies',
      categoryId: 26,
      categoryName: 'beanies',
    },
    /**
     * sweater — only product in Sweater category (id:17).
     * WC attributes: pa_color=Green, pa_size=Large/Medium/Small
     * Used for attribute-based relation tests.
     */
    sweater: {
      id: 61,
      name: 'Sweater',
      slug: 'sweater',
      categoryId: 17,
      categoryName: 'Sweater',
    },
  },

  categories: {
    /** Accessories — 5 products (shoes, hat, socks[backorder], red[OOS], mango) */
    accessories: { id: 19, name: 'Accessories' },
    /** Shirts — 4 products (blouse, shirt, shirt-cream, shirt-green) */
    shirts: { id: 18, name: 'Shirts' },
    /** beanies — 6 products, overlaps with Accessories on "red" */
    beanies: { id: 26, name: 'beanies' },
    /** Sweater — 1 product (Sweater) - isolated single-product category */
    sweater: { id: 17, name: 'Sweater' },
    /** Jackets — 1 product (Jacket) */
    jackets: { id: 20, name: 'Jackets' },
  },

  tags: {
    /** women tag — products: beanies(81), black(83/backorder), yellow(86), mango(88) */
    women: { id: 28, name: 'women' },
    /** webtoffee tag — products: pink beanies(82), blue(84) */
    webtoffee: { id: 31, name: 'webtoffee' },
  },

  /**
   * WC product attributes (taxonomies pa_*).
   * Only Sweater (ID 61) has these attribute terms assigned.
   */
  attributes: {
    /** pa_color — Sweater has term 'Green' */
    color: { name: 'color', term: 'Green' },
  },

  /**
   * Default plugin option values (used in afterEach resets).
   * Matches plugin PHP defaults from class-custom-related-products-admin.php.
   */
  defaults: {
    workingMode: 'custom',
    sliderEnabled: true,
    numberOfProducts: 12,
    title: 'Related Products',
    sortBy: 'rand',
    sortOrder: 'DESC',
  },

  /**
   * Slider UI — settings used by slider.spec width assertions (matches admin input 50–150).
   */
  slider: {
    widthPercentForE2E: 80,
  },
};

export default testData;
