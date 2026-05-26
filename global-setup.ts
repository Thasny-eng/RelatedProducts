import path from 'node:path';
import fs from 'node:fs';
import { chromium } from '@playwright/test';
import testData from './testUtils/testData';

async function globalSetup() {
  const { base } = testData.url;
  const { username, password } = testData.credentials.admin;

  if (!base || !username || !password) {
    throw new Error('Missing credentials in testData / .env — set WP_URL, ADMIN_USER, ADMIN_PASS');
  }

  const authDir = path.join(__dirname, 'auth');
  fs.mkdirSync(authDir, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  // wp-login: avoid networkidle — admin screens rarely reach idle (heartbeat, ajax, analytics).
  await page.goto(`${base}/wp-login.php`, { waitUntil: 'domcontentloaded', timeout: 60_000 });
  await page.locator('#user_login').fill(username);
  await page.locator('#user_pass').fill(password);
  await page.locator('#wp-submit').click();

  try {
    await page.waitForURL(
      (u) => {
        const s = String(u);
        return /\/wp-admin\//.test(s) && !/wp-login\.php/.test(s);
      },
      { timeout: 45_000 },
    );
  } catch {
    if (/wp-login\.php/.test(page.url())) {
      const errText =
        (await page
          .locator('#login_error, .login .message, #loginform .message')
          .first()
          .textContent()
          .catch(() => null))?.trim() ?? '';
      const hint = errText
        ? ` WordPress said: ${errText}`
        : ' Verify .env: WP_URL (no trailing slash), ADMIN_USER, ADMIN_PASS. Is Local/your site running?';
      throw new Error(`Login failed — still on wp-login.php.${hint}`);
    }
    throw new Error(
      `Login did not reach wp-admin. Final URL: ${page.url()} (expected a URL containing /wp-admin/)`,
    );
  }

  await context.storageState({
    path: path.join(authDir, 'admin.json'),
  });

  await browser.close();
}

export default globalSetup;
