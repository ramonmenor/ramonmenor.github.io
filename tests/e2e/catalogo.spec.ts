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
    await expect(visibles).toHaveCount(10);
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

  test('la mudanza carga la página, da presupuesto y la deja puesta en la casa nueva', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrir(page, 'mudanzas-pardo');
    const accion = page.locator('#accion');
    await expect(page.locator('#euros')).toHaveText('0 €');
    await page.locator('.toma').first().press('Enter');
    await expect(page.locator('#euros')).not.toHaveText('0 €');
    await expect(accion).toHaveText('Cargar lo que queda');
    await accion.press('Enter');
    await expect(accion).toHaveText('Vámonos', { timeout: 10000 });
    await accion.press('Enter');
    await expect(accion).toHaveText('Ponerlo derecho', { timeout: 10000 });
    await accion.press('Enter');
    await expect(page.locator('#dicho')).toContainText('Faltan los cables');
  });

  test('la radio se sintoniza con las flechas y dedica una canción', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrir(page, 'radio-patio');
    const titulo = page.locator('#titulo'), dial = page.locator('#dial');
    await expect(titulo).toHaveText('Buenos días desde el tercero');
    await dial.focus();
    await page.keyboard.press('ArrowRight');
    await expect(titulo).toHaveText('Recoged la ropa, que llueve');
    await page.keyboard.press('ArrowRight');
    await expect(titulo).not.toHaveText('Recoged la ropa, que llueve');
    await page.keyboard.press('ArrowRight');
    await expect(titulo).toHaveText('Dedícale una canción');
    await page.locator('#para').fill('Pepa');
    await page.locator('#para').press('Enter');
    await expect(page.locator('#texto')).toContainText('Va por Pepa');
    await expect(page.locator('#sonido')).toHaveText('Apagar');
  });

  test('el polo se monta, se congela y se acaba a mordiscos', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrir(page, 'polos-siberia');
    await page.getByRole('radio', { name: 'Horchata' }).first().check({ force: true });
    await expect(page.locator('#nombre')).toHaveText('Horchata, limón y azul');
    const nevera = page.locator('#nevera');
    await nevera.press('Enter');
    await expect(nevera).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#falta')).toHaveText('A salvo');
    expect(await page.locator('#todo').evaluate((m: HTMLElement) => m.inert)).toBe(true);
    await nevera.press('Enter');
    await expect(nevera).toHaveAttribute('aria-pressed', 'false');
    await page.locator('#morder').focus();
    await expect(async () => {
      await page.keyboard.press('Enter');
      await expect(page.locator('#falta')).toHaveText('Queda el palo', { timeout: 60 });
    }).toPass({ intervals: [20], timeout: 20000 });
    await nevera.press('Enter');
    await expect(page.locator('#falta')).toContainText('s de polo');
  });

  test('el calcetín rojo tiñe la web y la lejía la arregla', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrir(page, 'lavanderia-clarita');
    const fondo = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(await fondo()).toBe('rgb(255, 255, 255)');
    await page.locator('#calcetin').press('Enter');
    await expect(page.locator('#lavar')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#estado')).toHaveText('Ya está. Rosa. Todo.', { timeout: 10000 });
    await expect(page.locator('h1')).toHaveText('Entra blanco, sale rosa');
    expect(await fondo()).toBe('rgb(255, 177, 204)');
    await page.locator('#lejia').press('Enter');
    await expect(page.locator('h1')).toHaveText('Entra blanco, sale blanco');

    const pareja = page.locator('#fila button[data-k="verde con rombos azules"]');
    await pareja.first().press('Enter');
    await pareja.last().press('Enter');
    await expect(page.locator('#dicho')).toContainText('colada gratis');
  });

  test('el flequillo se corta, se tiñe y se pide hora', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrir(page, 'peluqueria-merche');
    const titular = page.locator('#titular');
    await expect(titular).toHaveText('No te veo');
    await page.locator('#igualar').press('Enter');
    await expect(titular).toHaveText('Ah, eres tú');
    await page.locator('.corte', { hasText: 'Melenón' }).press('Enter');
    await expect(titular).toHaveText('No te veo');
    await page.locator('.corte', { hasText: 'Cortina' }).press('Enter');
    await page.getByRole('radio', { name: 'Vino' }).check({ force: true });
    await page.getByRole('radio', { name: 'jueves a las 17:00' }).check({ force: true });
    await page.locator('#quien').fill('Pepa');
    await page.locator('#quien').press('Enter');
    await expect(page.locator('#resumen')).toHaveText('Pepa, el jueves a las 17:00');
    await expect(page.locator('#detalle')).toContainText('Corte cortina y tinte vino: 36 €');
  });
});
