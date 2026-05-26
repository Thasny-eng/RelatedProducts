# Manual-Only Test Cases — Related Products for WooCommerce

TestRail Suite 51 · Related Products-Free  
These cases cannot be automated with the current POM setup. Each entry explains why.

---

## Section 609 — Working Mode & General Settings

| Case ID | Title | Reason manual |
|---------|-------|---------------|
| C6633 | Verify all settings fields display correct tooltips on hover | UI tooltip content is implementation-specific, subject to copy changes, and low regression value as an automated check. |

---

## Section 610 — Advanced / WPML Settings

| Case ID | Title | Reason manual |
|---------|-------|---------------|
| C5508 | Verify "Use original product ID (WPML)" displays translated related products | Requires WPML plugin to be installed, licensed, and configured with a secondary language. Not available in the test environment. |
| C5509 | Verify disabling "Use original product ID (WPML)" hides related products on translated pages | Same as C5508 — WPML dependency. |

---

## Section 612 — Compatibility

| Case ID | Title | Reason manual |
|---------|-------|---------------|
| C6631 | Verify compatibility with latest WordPress and WooCommerce versions | Requires a dedicated environment upgrade. Not suitable for E2E regression against a fixed local install. |
| C6632 | Verify Related Products widget displays correctly across popular themes | Requires switching themes (Storefront, Astra, Divi, etc.) — destructive to the shared test environment. |
| C7472 | Verify plugin functionality with WooCommerce HPOS enabled | Requires WooCommerce 8.0+ and toggling the HPOS feature flag — a one-way DB migration in some versions. |

---

## Section 613 — Installation & Activation

| Case ID | Title | Reason manual |
|---------|-------|---------------|
| C5492 | Verify the plugin can be successfully installed and activated | Plugin install via wp-admin requires file upload and is a one-time setup step; not a regression scenario. |
| C6638 | Verify password-protected products do not appear in related products | Requires creating/removing a WordPress post-password on a product. The current PRODUCT_EDIT PO does not expose password fields. Could be added as a future automation gap. |
| C6639 | Verify uploading a new plugin ZIP replaces the older version without fatal errors | Requires maintaining multiple plugin ZIP versions and performing a destructive upgrade. Manual QA task per release. |

---

## Summary

| Section | Automated | Manual |
|---------|-----------|--------|
| 609 — Working Mode & General Settings | C5493, C5494, C5495, C5502, C5503, C5504, C5505, C5506, C5507, C5511, C5512 | C6633 |
| 466 — Display Settings / Filtering & Sorting | C5496, C5497, C5498, C5499, C5500, C5501, C5510, C5513, C5514, C5515, C5516, C5519, C5520, C5521, C5522, C5523, C5524, C5525, C5526, C5527, C5528, C5529, C6623, C6624, C6625, C6626, C6627 | — |
| 610 — Advanced Settings | C6628, C6629, C6630 | C5508, C5509 |
| 611 — Product-Level Settings | C5517, C5518, C6634, C6635, C6636, C6637 | — |
| 612 — Compatibility | — | C6631, C6632, C7472 |
| 613 — Installation & Activation | C5493 | C5492, C6638, C6639 |
| 2646 — Gap Coverage | C23675, C23676, C23677, C23678, C23679, C23680, C23681, C23682, C23683 | — |

**Total automatable: 56 cases across 9 spec files**  
**Total manual-only: 9 cases**
