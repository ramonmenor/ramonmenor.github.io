import { test, expect } from '@playwright/test';

// Valen con el blog vacío y con cualquier número de entradas
test.describe('Blog', () => {
  test('se entra desde la portada, al lado de Activar sistema', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#loader')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /activar sistema/i })).toBeInViewport();
    await page.getByRole('link', { name: 'Blog', exact: true }).click();
    await page.waitForURL('**/blog/');
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
  });

  test('la lista enseña todas las entradas y cada una se abre sin errores ni desbordes', async ({ page, request }) => {
    const errores: string[] = [];
    page.on('pageerror', (e) => errores.push(e.message));
    const entradas: { slug: string; titulo: string }[] = await (await request.get('/blog/indice.json')).json();

    await page.goto('/blog/');
    await expect(page.locator('.entrada')).toHaveCount(entradas.length);
    if (!entradas.length) await expect(page.getByText('Todavía no hay entradas')).toBeVisible();

    for (const { slug, titulo } of entradas) {
      await page.goto(`/blog/${slug}/`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), slug).toBeLessThanOrEqual(0);
    }
    expect(errores).toEqual([]);
  });

  test('sale en el menú, en el directorio del HUD y en el buscador', async ({ page, isMobile }) => {
    await page.goto('/hud/');
    await expect(page.locator('.arbol a[href="/blog/"]')).toContainText(/\d+ entradas?/);

    await page.goto('/myapps/');
    if (isMobile) await page.locator('#menu-open').click();
    await expect(page.locator('#side a[href="/blog/"]')).toBeVisible();
    await page.keyboard.press('Escape');

    await page.keyboard.press('Control+k');
    await page.locator('#rm-palette input').fill('blog');
    await expect(page.locator('#rm-palette .rmp-item').first()).toContainText('Blog');
    await page.keyboard.press('Enter');
    await page.waitForURL('**/blog/');
  });

  test('la entrada es una ventana: letra propia, avance de lectura y botón de cerrar', async ({ page, request }) => {
    const [primera] = await (await request.get('/blog/indice.json')).json();
    test.skip(!primera, 'Sin entradas');
    await page.goto(`/blog/${primera.slug}/`);
    await expect(page.locator('.barra p')).toHaveText(`~/blog/${primera.slug}.md`);
    await expect.poll(() => page.evaluate(() => [...document.fonts].some((f) => f.family.includes('iA Writer Quattro') && f.status === 'loaded'))).toBe(true);

    await expect(page.locator('.avance b')).toHaveText('0 %');
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.locator('.avance b')).toHaveText('100 %');

    await page.evaluate(() => scrollTo(0, 0));
    await page.getByRole('link', { name: 'Cerrar la entrada y volver al blog' }).click();
    await page.waitForURL('**/blog/');
  });
});
