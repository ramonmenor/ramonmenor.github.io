import { test, expect } from '@playwright/test';

test.describe('Programar con IA', () => {
  test('carga sin errores ni desbordes con los dos agentes', async ({ page }) => {
    const errores: string[] = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
    for (const con of ['claude', 'codex']) {
      await page.goto(`/programar-con-ia/?con=${con}`);
      await expect(page.getByRole('heading', { level: 1, name: 'Programar con IA' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
    expect(errores).toEqual([]);
  });

  test('se llega desde el menú y cada entrada del índice tiene su sección', async ({ page, isMobile }) => {
    await page.goto('/myapps/');
    if (isMobile) await page.getByRole('button', { name: 'Abrir menú' }).click();
    await page.getByRole('link', { name: 'Programar con IA' }).click();
    await page.waitForURL('**/programar-con-ia/');
    const rotas = await page.locator('.indice').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).hash).filter((h) => !document.querySelector(h)));
    expect(rotas).toEqual([]);
  });

  test('el selector cambia las órdenes y se recuerda', async ({ page }) => {
    await page.goto('/programar-con-ia/');
    const orden = page.locator('#orden');
    await expect(orden.getByText('/code-review').first()).toBeVisible();

    await page.locator('.agente', { hasText: 'Codex' }).click();
    await expect(page).toHaveURL(/con=codex/);
    await expect(orden.getByText('/code-review').first()).toBeHidden();
    await expect(orden.getByText('/review', { exact: true }).first()).toBeVisible();

    await page.goto('/programar-con-ia/');
    await expect(page.getByRole('radio', { name: 'Codex' })).toBeChecked();
  });

  test('completar el encargo quita lo que hay que adivinar', async ({ page }) => {
    await page.goto('/programar-con-ia/');
    const titulo = page.locator('#dudas-titulo');
    const salida = page.locator('#salida');
    await expect(titulo).toHaveText('Le toca adivinar 3 cosas');

    await page.getByRole('checkbox', { name: 'Dónde mirar' }).check();
    await expect(titulo).toHaveText('Le toca adivinar 2 cosas');
    await page.getByRole('checkbox', { name: 'Qué no debe tocar' }).check();
    await expect(titulo).toHaveText('Le toca adivinar 1 cosa');

    // Escribir en una parte la añade; vaciarla la quita
    const fin = page.getByRole('textbox', { name: 'Cuándo está terminado' });
    await fin.fill('Cuando compile.');
    await expect(titulo).toHaveText('No le queda nada que adivinar');
    await expect(salida).toContainText('Cuando compile.');
    await fin.fill('');
    await expect(titulo).toHaveText('Le toca adivinar 1 cosa');

    await page.getByRole('button', { name: 'Entender código ajeno' }).click();
    await expect(salida).toHaveText('Explícame cómo funcionan los pagos.');
    await expect(titulo).toHaveText('Le toca adivinar 3 cosas');
  });

  test('copia el encargo completo', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/programar-con-ia/');
    await page.getByRole('checkbox', { name: 'Dónde mirar' }).check();
    await page.getByRole('button', { name: 'Copiar encargo' }).click();
    await expect(page.locator('.rm-toast')).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'Arregla el login.\nFalla al volver a entrar con la sesión caducada. Mira cómo se renueva el token en src/auth/.',
    );
  });

  test('sale en el buscador rápido', async ({ page }) => {
    await page.goto('/myapps/');
    await page.keyboard.press('Control+k');
    await page.locator('#rm-palette input').fill('claude');
    await expect(page.locator('#rm-palette [role="option"]').first()).toContainText('Programar con IA');
  });
});
