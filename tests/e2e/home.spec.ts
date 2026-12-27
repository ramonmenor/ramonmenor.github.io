import { test, expect } from '@playwright/test';

test.describe('Página Principal y Navegación', () => {
  test('la página de inicio carga y activa el sistema', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Ramón Menor/i);

    await page.getByRole('button', { name: /activar sistema/i }).click();
    await page.waitForURL('**/hud/');
    await expect(page.getByRole('heading', { name: /ramonmenor\.es/i })).toBeVisible();

    // Con el sistema activo, la portada lleva directa al HUD
    await page.goto('/');
    await page.waitForURL('**/hud/');
  });

  for (const ruta of ['/myapps/', '/catalogo/', '/juegos/', '/programar-con-ia/', '/cv/']) {
    test(`cerrar sistema desde ${ruta} muestra el apagado y acaba en el botón de activar`, async ({ page, isMobile }) => {
      await page.goto(ruta);
      if (isMobile) await page.locator('#menu-open').click();
      // Con el teclado: en desarrollo, la barra de Astro tapa el botón en móvil
      await page.getByRole('button', { name: 'Cerrar sistema' }).press('Enter');
      await page.waitForURL((url) => url.pathname === '/');
      await expect(page.getByText('Cerrando sistema')).toBeVisible();
      await expect(page.getByText('Apagando apps')).toBeVisible();
      await expect(page.getByText('Cargando núcleo de herramientas')).toBeHidden();

      await expect(page.locator('#loader')).toHaveCount(0);
      await expect(page.getByRole('button', { name: /activar sistema/i })).toBeInViewport();
      await expect(page).toHaveURL('/');

      // Solo una vez: al recargar vuelve el arranque normal
      await page.reload();
      await expect(page.getByText('Cerrando sistema')).toBeHidden();
    });
  }

  test('cerrar sistema desde el buscador de una app también lo apaga', async ({ page }) => {
    await page.goto('/apps/pomodoro/index.html');
    await page.keyboard.press('Control+k');
    await page.locator('#rm-palette input').fill('cerrar sistema');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Cerrando sistema')).toBeVisible();
    await expect(page.locator('#loader')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /activar sistema/i })).toBeInViewport();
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
