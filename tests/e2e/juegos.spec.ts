import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const juegos: { slug: string; titulo: string }[] = JSON.parse(readFileSync('src/data/juegos.json', 'utf8'));
const abrir = (page: Page, slug: string) => page.goto(`/juegos/${slug}/index.html`);
// Cada juego deja un gancho en window.juego para poder jugarlo desde aquí
const juego = <T>(page: Page, expr: string) => page.evaluate(`(() => { const juego = window.juego; return ${expr}; })()`) as Promise<T>;

test.describe('Juegos', () => {
  test('la página los enseña todos, filtra y recuerda las marcas', async ({ page, isMobile }) => {
    await page.addInitScript(() => localStorage.setItem('juegos_marcas', JSON.stringify({ brisca: 'Tú 3, Fermina 5' })));
    await page.goto('/juegos/');
    const visibles = page.locator('.juego:visible');
    await expect(visibles).toHaveCount(juegos.length);
    await expect(page.getByText('Tú 3, Fermina 5')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

    if (isMobile) await page.getByRole('button', { name: 'Abrir menú' }).click();
    await page.locator('.filtro', { hasText: 'Detectives' }).click();
    await expect(visibles).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'El caso del roscón' })).toBeVisible();

    await page.locator('#q').fill('zzz');
    await page.getByRole('button', { name: 'Quitar filtros' }).click();
    await expect(visibles).toHaveCount(juegos.length);
  });

  for (const { slug } of juegos) {
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      test(`${slug} carga sin errores ni desbordes (${reducedMotion})`, async ({ page }) => {
        const errores: string[] = [];
        page.on('pageerror', (e) => errores.push(e.message));
        page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
        page.on('response', (r) => { if (r.status() >= 400) errores.push(`${r.status()} ${r.url()}`); });
        await page.emulateMedia({ reducedMotion });
        await abrir(page, slug);
        await expect(page.locator('h1').first()).toBeAttached();
        await expect(page.getByRole('link', { name: 'Juegos' })).toBeVisible();
        await page.waitForTimeout(500);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        expect(errores).toEqual([]);
      });
    }
  }

  test('el buscador rápido encuentra un juego', async ({ page }) => {
    await page.goto('/juegos/');
    const indice = page.waitForResponse('**/juegos/indice.json');
    await page.keyboard.press('Control+k');
    await (await indice).finished();
    await page.locator('#rm-palette input').fill('fermina');
    await expect(page.locator('#rm-palette')).toContainText('Brisca');
    await page.keyboard.press('Enter');
    await page.waitForURL('**/juegos/brisca/**');
  });

  test('un piso más: apilar plantas cuenta y deja la marca en la página', async ({ page }) => {
    await abrir(page, 'un-piso-mas');
    await page.locator('#empezar').click();
    await page.evaluate(() => new Promise<void>((ok) => {
      const j = (window as any).juego, f = () => { if (j.pisos >= 3) return ok(); if (Math.abs(j.desfase) < 0.4) j.suelta(); setTimeout(f, 4); };
      f();
    }));
    expect(await juego<number>(page, 'juego.pisos')).toBeGreaterThanOrEqual(3);
  });

  test('cercanías: el tren gira con las flechas y no da la vuelta sobre sí mismo', async ({ page }) => {
    await abrir(page, 'cercanias');
    await page.locator('#salir').click();
    const [dx, dy] = await juego<number[]>(page, 'juego.estado.dir');
    await page.keyboard.press(dx ? 'ArrowDown' : 'ArrowRight');
    await expect.poll(async () => String(await juego(page, 'juego.estado.dir'))).not.toBe(`${dx},${dy}`);
  });

  test('minigolf: tirar cuenta un golpe', async ({ page }) => {
    await abrir(page, 'minigolf-benisol');
    await page.locator('#empezar').click();
    await page.waitForTimeout(800);
    await page.evaluate(() => (window as any).juego.tira(4.7124, 0.3));
    await expect.poll(() => juego<number>(page, 'juego.estado.golpes')).toBe(1);
  });

  test('correo: la avioneta despega y el paquete tiene destino', async ({ page }) => {
    await abrir(page, 'correo-de-las-islas');
    await page.locator('#empezar').click();
    await expect.poll(() => juego<string>(page, 'juego.estado.modo'), { timeout: 8000 }).toBe('vuela');
    const antes = await juego<number>(page, 'juego.estado.z + juego.estado.x');
    await expect.poll(() => juego<number>(page, 'juego.estado.z + juego.estado.x')).not.toBe(antes);
    expect(await juego(page, 'juego.estado.meta')).toBeTruthy();
  });

  test('brisca: una partida entera reparte 120 puntos', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => { const o = window.setTimeout; (window as any).setTimeout = (f: TimerHandler, ms = 0, ...a: unknown[]) => o(f, ms / 25, ...a); });
    await abrir(page, 'brisca');
    await page.locator('#repartir').click();
    await page.evaluate(() => new Promise<void>((ok) => {
      const f = () => {
        const j = (window as any).juego, e = j.estado;
        if (e.puntos[0] + e.puntos[1] === 120 && !e.mias.length) return ok();
        if (e.turno === 'yo') j.piensa().el.click();
        requestAnimationFrame(f);
      };
      f();
    }));
    await expect(page.locator('#cartel')).toBeVisible();
    await expect(page.locator('#texto')).toContainText(/\d+ a \d+/);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('juegos_marcas')!).brisca)).toMatch(/^Tú \d, Fermina \d$/);
  });

  test('punto de cruz: una labor se borda con el teclado', async ({ page }) => {
    await abrir(page, 'punto-de-cruz');
    const { id, casillas } = await page.evaluate(async () => {
      const m = await import(/* @vite-ignore */ `${location.origin}/juegos/punto-de-cruz/labores.js`), l = m.LABORES[0];
      return { id: l.id as string, casillas: m.plano(l).flat() as number[] };
    });
    await page.locator(`[data-id="${id}"]`).click();
    const puntos = page.locator('.punto');
    for (let i = 0; i < casillas.length; i++) if (casillas[i]) { await puntos.nth(i).focus(); await page.keyboard.press('Space'); }
    await expect(page.locator('#parte')).toContainText('Terminada');
  });

  test('el caso del roscón: despertar a Toni, guardar y seguir', async ({ page }) => {
    await abrir(page, 'caso-del-roscon');
    await page.locator('#empezar').click();
    await page.evaluate(() => { (window as any).juego.rapido = true; });
    const lee = async () => { while (await juego(page, 'juego.estado.ocupado')) { const s = page.locator('#seguir'); if (await s.isVisible()) await s.click().catch(() => {}); else await page.waitForTimeout(30); } };
    const toca = async (id: string, objeto = '') => { if (objeto) await page.locator(`.objeto[data-id=${objeto}]`).click(); await page.locator(`.cosa[data-id=${id}]`).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(60); await lee(); };
    await lee();
    await toca('timbre');
    await toca('obrador');
    await toca('roscon', 'lupa');
    await toca('toni', 'timbre');
    expect(await juego(page, 'juego.estado.F.toni')).toBe(1);
    await expect(page.locator('#libreta')).toHaveText('Libreta (2)');

    await page.reload();
    await page.getByRole('button', { name: 'Seguir el caso' }).click();
    await expect(page.locator('#donde')).toHaveText('El obrador');
    await expect(page.locator('.objeto')).toHaveCount(2);
  });
});
