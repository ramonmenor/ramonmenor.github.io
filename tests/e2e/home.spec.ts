import { test, expect } from '@playwright/test';

test.describe('Página Principal y Navegación', () => {
  test('la página de inicio carga y activa el sistema', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Ramón Menor/i);

    await page.getByRole('button', { name: /activar sistema/i }).click();
    await page.waitForURL('**/myapps/**');
    await expect(page.getByRole('heading', { name: 'My apps' })).toBeVisible();
  });

  test('la página de CV carga sin errores', async ({ page }) => {
    await page.goto('/cv/');
    await expect(page).toHaveTitle(/CV|Ramón Menor/i);
  });

  test('el modo claro se aplica y se conserva al entrar en una app', async ({ page, isMobile }) => {
    await page.goto('/myapps/');
    const html = page.locator('html');
    await expect(html).not.toHaveAttribute('data-theme', 'light');

    if (isMobile) await page.getByRole('button', { name: /menú/i }).click();
    await page.locator('[data-theme-toggle]:visible').first().click();
    await expect(html).toHaveAttribute('data-theme', 'light');

    await page.goto('/apps/pomodoro/index.html');
    await expect(html).toHaveAttribute('data-theme', 'light');
  });

  test('el menú de categorías filtra las aplicaciones', async ({ page, isMobile }) => {
    await page.goto('/myapps/');
    await expect(page.getByRole('heading', { name: 'JSON Formatter' })).toBeVisible();

    if (isMobile) await page.getByRole('button', { name: /menú/i }).click();
    await page.locator('.category-filter', { hasText: 'Finanzas' }).click();
    await expect(page.getByRole('heading', { name: 'Dividir Cuenta' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'JSON Formatter' })).toBeHidden();
  });
});
