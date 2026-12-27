import { test, expect, type Page } from '@playwright/test';

const consola = async (page: Page, orden: string) => {
  await page.locator('#entrada').fill(orden);
  await page.locator('#entrada').press('Enter');
};

test.describe('HUD', () => {
  test('enseña los módulos, el directorio y el arranque, sin errores ni desborde', async ({ page }) => {
    const errores: string[] = [];
    page.on('pageerror', (e) => errores.push(e.message));
    await page.goto('/hud/');

    await expect(page.locator('.modulo:visible')).toHaveCount(6);
    await expect(page.locator('.arbol a')).toHaveCount(6);
    await expect(page.locator('#salida')).toContainText('Bienvenido a ramonmenor.es');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errores).toEqual([]);
  });

  for (const [width, height] of [[1344, 756], [1366, 625], [1440, 900], [2560, 1440], [3440, 1440]]) {
    test(`llena una pantalla de ${width}x${height} sin desplazarse`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'en móvil las ventanas van en columna');
      await page.setViewportSize({ width, height });
      await page.goto('/hud/');
      const m = await page.evaluate(() => {
        const caja = (s: string) => document.querySelector(s)!.getBoundingClientRect();
        return {
          alto: document.documentElement.scrollHeight - innerHeight,
          izquierda: caja('.cabecera').left / innerWidth, derecha: 1 - caja('.cabecera').right / innerWidth,
          abajo: 1 - caja('.pie').bottom / innerHeight,
        };
      });
      expect(m.alto).toBeLessThanOrEqual(0);
      for (const hueco of [m.izquierda, m.derecha, m.abajo]) {
        expect(hueco).toBeGreaterThanOrEqual(0);
        expect(hueco).toBeLessThan(0.035);
      }
    });
  }

  test('todos los enlaces llevan a una página que existe', async ({ page, request }) => {
    await page.goto('/hud/');
    const enlaces = await page.locator('.modulo, .arbol a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    expect(enlaces.length).toBe(25);
    const estados = await Promise.all(enlaces.map(async (href) => `${(await request.get(href)).status()} ${href}`));
    expect(estados.filter((e) => !e.startsWith('200 '))).toEqual([]);
  });

  test('las apps recientes van primero y las ocultas no salen', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('rm_recent_apps', JSON.stringify(['habitos', 'porcentajes']));
      localStorage.setItem('rm_apps_permissions_override', JSON.stringify({ 'json-formatter': { visible: false }, porcentajes: { isPrivate: true } }));
    });
    await page.goto('/hud/');
    const visibles = page.locator('.modulo:visible');
    await expect(visibles).toHaveCount(6);
    await expect(visibles.nth(0)).toContainText('Hábitos');
    await expect(visibles.nth(1)).toContainText('CON PIN');
    await expect(page.locator('.modulo:visible[data-id="json-formatter"]')).toHaveCount(0);
  });

  test('el buscador se abre desde el campo central y con Ctrl+K', async ({ page }) => {
    await page.goto('/hud/');
    await page.locator('.busca-campo').click();
    await expect(page.locator('#rm-palette input')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#rm-palette')).toBeHidden();
    await page.keyboard.press('Control+k');
    await expect(page.locator('#rm-palette input')).toBeFocused();
  });

  test('la consola responde, calcula, avisa de lo que no conoce y abre apps', async ({ page }) => {
    await page.goto('/hud/');
    const salida = page.locator('#salida');
    await expect(salida).toContainText('Bienvenido');

    await page.keyboard.press(':');
    await expect(page.locator('#entrada')).toBeFocused();
    await expect(page.locator('#entrada')).toHaveValue('');

    await consola(page, 'ayuda');
    await expect(salida).toContainText('abre una app o sección');
    await consola(page, '20% de 150');
    await expect(salida).toContainText('= 30');
    await consola(page, '<b>hola</b>');
    await expect(salida).toContainText('No conozco la orden «<b>hola</b>»');
    await consola(page, 'tema');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.locator('#entrada').press('ArrowUp');
    await expect(page.locator('#entrada')).toHaveValue('tema');

    await consola(page, 'abrir hábitos');
    await page.waitForURL('**/apps/habitos/**');
  });

  test('las ventanas se pliegan y se cierran, se recuerda y se recuperan', async ({ page }) => {
    await page.goto('/hud/');
    await page.getByRole('button', { name: /plegar: mis apps/i }).click();
    await expect(page.locator('#modulos')).toBeHidden();
    await page.getByRole('button', { name: /cerrar: directorio/i }).click();
    await expect(page.locator('.directorio')).toBeHidden();

    await page.reload();
    await expect(page.locator('#modulos')).toBeHidden();
    await page.getByRole('button', { name: '+ DIRECTORIO' }).click();
    await expect(page.locator('.directorio')).toBeVisible();
    await expect(page.locator('#cerradas')).toBeHidden();

    await consola(page, 'ventanas');
    await expect(page.locator('#modulos')).toBeVisible();
  });

  test('cerrar sistema lleva al apagado', async ({ page }) => {
    await page.goto('/hud/');
    await page.getByRole('button', { name: 'Cerrar sistema' }).press('Enter');
    await page.waitForURL((url) => url.pathname === '/');
    await expect(page.getByText('Cerrando sistema')).toBeVisible();
    await expect(page.locator('#loader')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /activar sistema/i })).toBeInViewport();
  });
});
