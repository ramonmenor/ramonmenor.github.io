import { test, expect } from '@playwright/test';

test.describe('App Navigation and Functionality', () => {

  test('Homepage loads correctly', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Herramientas');
    await expect(page.locator('a[href="/catalogo/"]')).toBeVisible();
  });

  test('Catalog page loads and displays apps', async ({ page }) => {
    await page.goto('/catalogo/');
    await expect(page.locator('h1')).toContainText('Catálogo');

    // Check that app cards are visible
    const appCards = page.locator('.app-card');
    await expect(appCards.first()).toBeVisible();

    // Count apps
    const count = await appCards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('Category filters work', async ({ page }) => {
    await page.goto('/catalogo/');

    // Click on a category filter
    await page.click('button[data-category="Developer"]');

    // Wait for filter to apply
    await page.waitForTimeout(500);

    // Check that filtered apps are visible
    const visibleCards = page.locator('.app-card:visible');
    expect(await visibleCards.count()).toBeGreaterThan(0);
  });

  test('CV page loads correctly', async ({ page }) => {
    await page.goto('/cv');
    await expect(page.locator('h2')).toContainText('Ramón Menor');
    await expect(page.getByText('Experiencia Profesional')).toBeVisible();
  });

});

test.describe('JSON Formatter App', () => {

  test('JSON Formatter loads and works', async ({ page }) => {
    await page.goto('/apps/json-formatter/');

    // Check page loaded
    await expect(page.locator('h1, strong')).toContainText('JSON');

    // Find input and output elements
    const input = page.locator('#input-json');
    const output = page.locator('#output-json');
    const formatBtn = page.locator('#btn-format');

    // Type JSON
    await input.fill('{"test":"value","number":123}');

    // Click format button
    await formatBtn.click();

    // Check output
    await expect(output).not.toBeEmpty();
    const outputText = await output.textContent();
    expect(outputText).toContain('test');
    expect(outputText).toContain('value');
  });

  test('JSON Formatter validates invalid JSON', async ({ page }) => {
    await page.goto('/apps/json-formatter/');

    const input = page.locator('#input-json');
    const formatBtn = page.locator('#btn-format');
    const status = page.locator('#status-text');

    // Type invalid JSON
    await input.fill('{invalid json}');
    await formatBtn.click();

    // Check error status
    await expect(status).toContainText('Error');
  });

});

test.describe('Color Converter App', () => {

  test('Color Converter loads and works', async ({ page }) => {
    await page.goto('/apps/color-converter/');

    // Check page loaded
    await expect(page.locator('strong')).toContainText('Color');

    // Find color input
    const hexInput = page.locator('#hex-text');

    // Change color
    await hexInput.fill('#ff0000');
    await hexInput.press('Enter');

    // Wait for conversion
    await page.waitForTimeout(300);

    // Check RGB output
    const rgbOutput = page.locator('#fmt-rgb');
    await expect(rgbOutput).toContainText('255');
  });

});

test.describe('Other Apps Load', () => {

  const apps = [
    { path: '/apps/base64-converter/', name: 'Base64' },
    { path: '/apps/hash-uuid/', name: 'Hash' },
    { path: '/apps/sql-formatter/', name: 'SQL' },
    { path: '/apps/pomodoro/', name: 'Pomodoro' },
    { path: '/apps/dividir-cuenta/', name: 'Dividir' },
  ];

  for (const app of apps) {
    test(`${app.name} app loads`, async ({ page }) => {
      await page.goto(app.path);

      // Check that page loads (not 404)
      const title = await page.title();
      expect(title).not.toContain('404');

      // Check for header or main content
      const main = page.locator('main, body');
      await expect(main).toBeVisible();
    });
  }

});
