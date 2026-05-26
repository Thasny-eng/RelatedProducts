# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Playwright E2E test suite for the "Related Products for WooCommerce" WordPress plugin. Tests run against a local WordPress/WooCommerce instance managed by Local (formerly Local by Flywheel).

- **Test framework:** Playwright with TypeScript
- **Local site URL:** `http://localhost:10121`
- **Plugin under test:** `app/public/wp-content/plugins/webtoffee-related-products-for-woocommerce-*/`
- **Test working directory:** `PW-relatedproducts/`

## Commands

All commands run from `PW-relatedproducts/`:

```bash
npm test                    # Run all tests (headless, chromium)
npm run test:chromium       # Run with chromium project flag
npm run test:headed         # Run with visible browser
npm run report              # Open HTML report from last run

# Run a single test file
npx playwright test testFiles/slider.spec.ts

# Run a specific test by name
npx playwright test --grep "test name here"
```

## Environment Setup

Create `PW-relatedproducts/.env` (see `.env.example`):
```
WP_URL=http://localhost:10121
ADMIN_USER=admin
ADMIN_PASS=admin@123?
```

The local WordPress site must be running before executing tests. The `global-setup.ts` authenticates as admin and saves session state to `auth/admin.json` — this runs automatically before tests.

## Architecture

### Page Object Model

`pageObjects/` contains four classes:
- `basePage.ts` — Abstract base with shared navigation/wait helpers
- `authentication.ts` — WordPress login
- `RELATED_PRODUCTS_SETTINGS.ts` — Plugin settings admin page (the primary page under test)
- `PRODUCT_EDIT.ts` — WooCommerce product editor (for product-level overrides)
- `STOREFRONT.ts` — Frontend product and cart pages (for verifying output)

### Fixtures (`testUtils/fixtures.ts`)

Three custom fixtures wrap the page objects: `settings`, `productEdit`, `storefront`. They use module-level singletons so pages are created once per worker and reused across tests (avoids repeated navigation cost).

### Centralized Test Utilities

All test configuration is kept out of spec files:
- **`testUtils/testData.ts`** — URLs, credentials (via dotenv), product/category/tag data
- **`testUtils/locators.ts`** — All CSS selectors in one place, organized by page section
- **`testUtils/assertions.ts`** — All `expect()` calls; spec files never call `expect()` directly

### Test Execution

- Workers: 1 (sequential) — required because tests share a single WordPress database state
- Retries: 2
- Timeout: 5 minutes per test (WooCommerce admin is slow locally)
- Auth state loaded from `auth/admin.json` for every test

### Test Data

The database contains pre-seeded products:
- **Accessories category (ID 19):** 5 products — shoes, hat, socks (backorder), red item (out of stock), mango
- **Shirts (ID 18)**, **beanies (ID 26)**, Sweater, Jackets categories also exist

Tests depend on this data being present; there is no test data setup/teardown within specs.
