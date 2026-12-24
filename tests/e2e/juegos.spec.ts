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
        await expect(page.getByRole('link', { name: 'Juegos', exact: true })).toBeVisible();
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

  test('que se va el autobús: saltar, agacharse y cogerlo', async ({ page }) => {
    await abrir(page, 'el-autobus');
    await page.locator('#empezar').click();
    await page.keyboard.press('ArrowUp');
    await expect.poll(() => juego<number>(page, 'juego.estado.y')).toBeGreaterThan(0.3);
    await expect.poll(() => juego<number>(page, 'juego.estado.y')).toBe(0);
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => juego<number>(page, 'juego.estado.agachado')).toBeGreaterThan(0);
    await juego(page, 'juego.auto(), juego.pon({ hueco: 0.5 })');
    await expect(page.locator('#ftitulo')).toHaveText('Lo has cogido');
    await expect(page.locator('#otra')).toHaveText('Día 2');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('juegos_marcas')!)['el-autobus'])).toBe('1 día sin perderlo');
  });

  test('palmas: tocar a compás cuenta', async ({ page }) => {
    await abrir(page, 'palmas');
    await page.locator('[data-id=tangos]').click();
    await page.evaluate(() => new Promise<void>((ok) => {
      const f = () => {
        const j = (window as any).juego, e = j.estado, x = e.lista.find((q: any) => !q.r && !q.y);
        if (e.hechas.length >= 4) return ok();
        if (x && e.t >= x.t) { x.y = 1; j.palma(); }
        setTimeout(f, 3);
      };
      f();
    }));
    expect((await juego<string[]>(page, 'juego.estado.hechas')).filter((h) => h === 'ole' || h === 'bien').length).toBeGreaterThanOrEqual(3);
  });

  test('una nube: echar café y leche hasta la raya', async ({ page }) => {
    await abrir(page, 'una-nube');
    await page.locator('[data-id=primero]').click();
    await page.evaluate(() => new Promise<void>((ok) => {
      const f = () => {
        const j = (window as any).juego, e = j.estado;
        if (e.notas.length) return ok();
        if (e.modo === 'pide' && e.resta) {
          const cafe = e.cafe < e.pide.cafe - 0.004, leche = !cafe && e.cafe + e.leche < e.pide.lleno - 0.004;
          j.echa('cafe', cafe); j.echa('leche', leche);
          if (!cafe && !leche) j.sirve();
        }
        setTimeout(f, 6);
      };
      f();
    }));
    expect(await juego<number>(page, 'juego.estado.bote')).toBeGreaterThan(0);
  });

  test('verbena: lanzar, puntuar y acabar las tres bolas', async ({ page }) => {
    await abrir(page, 'verbena');
    await page.locator('#empezar').click();
    await page.evaluate(() => new Promise<void>((ok) => {
      const f = () => {
        const j = (window as any).juego, e = j.estado;
        if (e.modo === 'final') return ok();
        // Cada bola pasa por los farolillos y después se deja caer por el centro
        if (e.carril && e.y > 840) { j.lanza(); setTimeout(() => j.pon({ carril: false, x: 160, y: 230, vx: 0, vy: 60 }), 300); setTimeout(() => j.pon({ carril: false, muelle: [false, false], x: 232, y: 880, vx: 0, vy: 200 }), 1100); }
        setTimeout(f, 200);
      };
      f();
    }));
    await expect(page.locator('#final')).toBeVisible();
    await expect(page.locator('#ftitulo')).toHaveText(/\d/);
  });

  test('doble fila: siguiendo la pista, el coche sale', async ({ page }) => {
    await abrir(page, 'doble-fila');
    await page.locator('#empezar').click();
    await expect.poll(async () => { await juego(page, "juego.estado.modo === 'juego' && juego.mueve(...juego.pista())"); return juego(page, 'juego.estado.modo'); }, { intervals: [60] }).not.toBe('juego');
    await expect(page.locator('#ftitulo')).toBeVisible();
  });

  test('el maletero: con ayuda, todo cabe y se cierra', async ({ page }) => {
    await abrir(page, 'el-maletero');
    await page.locator('#empezar').click();
    await expect.poll(async () => { await juego(page, 'juego.estado.cerrado || juego.ayuda()'); return juego(page, 'juego.estado.cerrado'); }, { intervals: [80] }).toBeTruthy();
    expect(await juego<{ dentro: boolean }[]>(page, 'juego.estado.bultos').then((b) => b.every((x) => x.dentro))).toBe(true);
  });

  test('parchís: tirar, mover y seguir la partida al volver', async ({ page }) => {
    await abrir(page, 'parchis');
    await juego(page, 'juego.amana(() => 0.4), juego.pon([[0, 10, 30, 72], [57, 1, 0, 0], [64, 0, 0, 20], [0, 0, 5, 36]])');
    await page.locator('#dado').click();
    await expect.poll(() => juego(page, 'juego.estado.modo')).toBe('elige');
    await juego(page, 'juego.auto()');
    await expect.poll(async () => JSON.stringify(await juego<number[][]>(page, 'juego.estado.f[0]'))).not.toBe('[0,10,30,72]');
    await page.reload();
    await expect(page.getByRole('button', { name: /seguir/i })).toBeVisible();
  });

  test('futbolín avenida: mover la barra y chutar', async ({ page, isMobile }) => {
    // Con el móvil en vertical la mesa se ve girada y la barra corre de lado a lado
    const tecla = isMobile ? 'ArrowRight' : 'ArrowDown';
    await abrir(page, 'futbolin-avenida');
    await page.locator('#rivales button').first().click();
    await expect.poll(() => juego(page, 'juego.estado.modo')).toBe('juego');
    const antes = await juego<number>(page, 'juego.estado.barra');
    await page.keyboard.down(tecla);
    await expect.poll(async () => Math.abs(await juego<number>(page, 'juego.estado.barra') - antes)).toBeGreaterThan(0.2);
    await page.keyboard.up(tecla);
    // El giro del chut dura muy poco: se apunta desde dentro de la página
    const giro = page.evaluate(() => new Promise<boolean>((ok) => {
      const fin = performance.now() + 3000, f = () => { const g = (window as any).juego.estado.gesto; if (g || performance.now() > fin) return ok(!!g); setTimeout(f, 4); };
      f();
    }));
    await page.locator('#bar').focus();
    await page.keyboard.press('Space');
    expect(await giro).toBe(true);
  });
});
