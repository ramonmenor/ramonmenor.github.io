import { test, expect } from '@playwright/test';

test('click on app cards navigates properly and check console errors', async ({ page }) => {
  const consoleMessages: string[] = [];
  page.on('console', msg => consoleMessages.push(`[${msg.type()}] ${msg.text()}`));
  page.on('pageerror', err => consoleMessages.push(`[PAGE_ERROR] ${err.message}`));
  page.on('response', resp => {
    if (resp.status() >= 400) {
      console.log(`[HTTP ${resp.status()}] ${resp.url()}`);
    }
  });

  await page.goto('/');

  const apps = [
    { selector: '.app-card[data-app-id="dividir-cuenta"]', expectedPath: '/apps/dividir-cuenta/' },
    { selector: '.app-card[data-app-id="json"]', expectedPath: '/apps/json-formatter/' },
    { selector: '.app-card[data-app-id="sql"]', expectedPath: '/apps/sql-formatter/' },
    { selector: '.app-card[data-app-id="pomodoro"]', expectedPath: '/apps/pomodoro/' },
    { selector: '.app-card[data-app-id="habitos"]', expectedPath: '/apps/habitos/' }
  ];

  for (const app of apps) {
    const card = page.locator(app.selector);
    await expect(card).toBeVisible();
    console.log(`Checking app: ${app.selector}`);
    const href = await card.getAttribute('href');
    console.log(`Href is: ${href}`);
    expect(href).toBe(app.expectedPath);
  }

  // Click on first app
  console.log('Clicking on dividir-cuenta...');
  await page.locator('.app-card[data-app-id="dividir-cuenta"]').click();
  await page.waitForURL('**/apps/dividir-cuenta/');
  console.log('Navigated to dividir-cuenta successfully! URL is:', page.url());

  // Click back to home
  await page.goto('/');

  // Click on json
  console.log('Clicking on json...');
  await page.locator('.app-card[data-app-id="json"]').click();
  await page.waitForURL('**/apps/json-formatter/');
  console.log('Navigated to json successfully! URL is:', page.url());

  console.log('Console logs during test:', consoleMessages);
});
