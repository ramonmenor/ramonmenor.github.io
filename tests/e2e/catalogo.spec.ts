import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const piezas: { slug: string; titulo: string }[] = JSON.parse(readFileSync('src/data/catalogo.json', 'utf8'));
const abrir = (page: Page, slug: string) => page.goto(`/catalogo/${slug}/index.html`);

test.describe('Catálogo', () => {
  test('muestra todas las piezas y filtra por tipo, categoría y texto', async ({ page, isMobile }) => {
    await page.goto('/catalogo/');
    const visibles = page.locator('.pieza:visible');
    await expect(visibles).toHaveCount(piezas.length);

    if (isMobile) await page.getByRole('button', { name: 'Abrir menú' }).click();
    await page.locator('.filtro', { hasText: 'Oficios' }).click();
    await expect(visibles).toHaveCount(2);
    await expect(page).toHaveURL(/cat=Oficios/);

    await page.goto('/catalogo/?q=calendario');
    await expect(page.getByRole('link', { name: 'Calendario de taco' })).toBeVisible();

    await page.locator('#q').fill('zzz');
    await expect(visibles).toHaveCount(0);
    await page.getByRole('button', { name: 'Quitar filtros' }).click();
    await expect(visibles).toHaveCount(piezas.length);
  });

  for (const { slug } of piezas) {
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      test(`${slug} carga sin errores ni desbordes (${reducedMotion})`, async ({ page }) => {
        const errores: string[] = [];
        page.on('pageerror', (e) => errores.push(e.message));
        page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
        page.on('response', (r) => { if (r.status() >= 400) errores.push(`${r.status()} ${r.url()}`); });
        await page.emulateMedia({ reducedMotion });
        await abrir(page, slug);
        await expect(page.locator('h1').first()).toBeAttached();
        await page.waitForTimeout(500);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        expect(errores).toEqual([]);
      });
    }
  }

  test('el buscador rápido encuentra las piezas sin tapar las acciones', async ({ page }) => {
    await page.goto('/catalogo/');
    const indice = page.waitForResponse('**/catalogo/indice.json');
    await page.keyboard.press('Control+k');
    await (await indice).finished();
    const dialogo = page.locator('#rm-palette [role="dialog"], #rm-palette[role="dialog"]').first();
    await dialogo.locator('input').fill('tema');
    await expect(dialogo).toContainText('Tema persiana');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.keyboard.press('Control+k');
    await dialogo.locator('input').fill('persiana');
    await page.keyboard.press('Enter');
    await page.waitForURL('**/catalogo/tema-persiana/**');
  });

  test('toldo y persiana se manejan con el teclado', async ({ page }) => {
    for (const slug of ['toldos-la-fresca', 'tema-persiana']) {
      await abrir(page, slug);
      const mando = page.getByRole('slider').first();
      const antes = await mando.getAttribute('aria-valuenow');
      await mando.focus();
      for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
      await expect(mando).not.toHaveAttribute('aria-valuenow', antes!);
    }
  });

  test('tendedero y calendario avanzan y vuelven con las flechas', async ({ page }) => {
    await abrir(page, 'carrusel-tendedero');
    await page.locator('#ropa').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#titulo')).toHaveText('Sábana bajera, con lucha');

    await abrir(page, 'calendario-taco');
    await page.locator('#fecha').fill('2027-01-05');
    await expect(page.locator('.viva .num')).toHaveText('5');
    await page.waitForTimeout(1200);
    await page.locator('.viva').focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('.viva')).toContainText('Reyes');
    await page.keyboard.press('ArrowUp');
    await expect(page.locator('#fecha')).toHaveValue('2027-01-05');
  });

  test('un aviso cerrado cae al suelo y se puede recoger', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrir(page, 'avisos-servilleta');
    await page.getByRole('button', { name: 'Algo ha fallado' }).click();
    await page.getByRole('button', { name: 'Cerrar aviso: No se ha guardado' }).click();
    const bola = page.getByRole('button', { name: 'Recoger del suelo: No se ha guardado' });
    await bola.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Cerrar aviso: No se ha guardado' })).toBeFocused();
    await expect(bola).toHaveCount(0);
  });

  test('el hilo se cambia con las flechas y el roto se cose sin ratón', async ({ page }) => {
    await abrir(page, 'la-zurcidora');
    await page.getByRole('radio', { name: 'Mostaza' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Rosa' })).toBeFocused();
    await expect(page.getByRole('radio', { name: 'Rosa' })).toBeChecked();
    await page.locator('#solo').press('Enter');
    await expect(page.locator('#estado')).toContainText('Cosido', { timeout: 8000 });
  });

  test('el foco no se pierde al devolver un plato ni al arrancar la cuenta', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrir(page, 'casa-remedios');
    await expect(page.locator('.plato')).toHaveCount(2);
    await page.locator('.plato').first().press('Enter');
    await expect(page.locator('.plato')).toHaveCount(1);
    await expect(page.locator('.plato')).toBeFocused();
    await page.locator('#arranca').press('Enter');
    await expect(page.locator('.plato')).toHaveCount(0);
    await expect(page.locator('.carta button').first()).toBeFocused();
  });

  test('la llave se mete, se gira y se descarga con el teclado', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrir(page, 'llaves-tomas');
    await page.locator('#meter').press('Enter');
    await expect(page.locator('#girar')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#guardar')).toBeFocused();
    const descarga = page.waitForEvent('download');
    await page.keyboard.press('Enter');
    expect((await descarga).suggestedFilename()).toMatch(/^llave-\d{6}\.svg$/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#inicio')).toBeFocused();
  });

  test('el abanico se abre, se cierra con Esc y devuelve el foco', async ({ page }) => {
    await abrir(page, 'menu-abanico');
    const clavillo = page.locator('#clavillo');
    await expect(clavillo).toHaveAttribute('aria-expanded', 'true');
    await page.getByRole('link', { name: 'El país' }).press('Enter');
    await expect(page.locator('#titulo')).toHaveAttribute('aria-label', 'El país');
    await page.keyboard.press('Escape');
    await expect(clavillo).toBeFocused();
    await expect(clavillo).toHaveAttribute('aria-expanded', 'false');
  });

  test('el dominó tiene en cuenta lo que se escribe mientras caen las fichas', async ({ page }) => {
    await abrir(page, 'formulario-domino');
    for (const [id, valor] of [['nombre', 'Ana'], ['correo', 'ana@bar.es'], ['pareja', 'Paqui'], ['movil', '612345678']]) await page.locator(`#${id}`).fill(valor);
    await page.locator('#dia').selectOption({ index: 2 });
    await page.locator('#enviar').press('Enter');
    await page.locator('#grito').fill('Cierro');
    await expect(page.locator('#parte')).toHaveText('Ya están todas en pie. Empuja otra vez.', { timeout: 8000 });
    await expect(page.locator('#enviar')).toHaveAttribute('aria-disabled', 'false');
    await page.locator('#enviar').press('Enter');
    await expect(page.locator('#parte')).toContainText('Quedáis apuntados', { timeout: 8000 });
  });

  test('la bufanda y el bordado se descargan', async ({ page }) => {
    for (const [slug, boton] of [['bufanda-lectura', '#guardar'], ['la-zurcidora', '#bajar']]) {
      await abrir(page, slug);
      const descarga = page.waitForEvent('download');
      await page.locator(boton).click();
      expect((await descarga).suggestedFilename()).toMatch(/\.(png|svg)$/);
    }
  });
});
