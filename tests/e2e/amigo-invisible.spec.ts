import { test, expect, type Page } from '@playwright/test';

const URL_APP = '/apps/amigo-invisible/index.html';

async function apuntar(page: Page, nombres: string) {
  await page.fill('#input-person', nombres);
  await page.click('#form-person button[type="submit"]');
}
async function separar(page: Page, a: string, b: string) {
  await page.selectOption('#pair-a', { label: a });
  await page.selectOption('#pair-b', { label: b });
  await page.click('#form-pair button[type="submit"]');
}
// A quién regala cada uno, según el enlace que se le manda
async function repartir(page: Page) {
  const enlaces = await page.locator('[data-via="whatsapp"]').evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).searchParams.get('text')!.split('\n').pop()!));
  return enlaces.map((enlace) => {
    const [, de, a] = JSON.parse(Buffer.from(enlace.split('#s=')[1], 'base64url').toString('utf8'));
    return { de: de as string, a: a as string, enlace };
  });
}

test.describe('Amigo invisible', () => {
  test.beforeEach(async ({ page }) => { await page.goto(URL_APP); });

  test('no deja sortear con menos de tres y no repite nombres', async ({ page }) => {
    await expect(page.locator('#btn-draw')).toBeDisabled();
    await apuntar(page, 'Ana, Luis');
    await expect(page.locator('#btn-draw')).toBeDisabled();
    await apuntar(page, 'ANA, José e Íñigo');
    await expect(page.locator('.person')).toHaveCount(4);
    await separar(page, 'José', 'Íñigo');
    await expect(page.locator('.pair')).toHaveText('José e Íñigo✕');
    await expect(page.locator('.rm-toast')).toContainText('ANA');
    await expect(page.locator('#btn-draw')).toBeEnabled();
  });

  test('cada persona da y recibe una vez, nadie se toca a sí mismo y se respetan las parejas', async ({ page }) => {
    page.on('dialog', (d) => d.accept());
    const gente = ['Ana', 'Luis', 'Marta', 'Íñigo', 'Begoña', 'Zoe'];
    await apuntar(page, gente.join(', '));
    await separar(page, 'Ana', 'Luis');
    await separar(page, 'Marta', 'Íñigo');
    for (let i = 0; i < 12; i++) {
      await page.click('#btn-draw');
      const reparto = await repartir(page);
      expect(reparto.map((r) => r.de)).toEqual(gente);
      expect(reparto.map((r) => r.a).sort()).toEqual([...gente].sort());
      for (const { de, a } of reparto) {
        expect(a).not.toBe(de);
        for (const pareja of [['Ana', 'Luis'], ['Marta', 'Íñigo']]) expect(pareja.includes(de) && pareja.includes(a)).toBe(false);
      }
      await page.click('#btn-redo');
    }
  });

  test('avisa cuando las parejas no dejan ningún reparto', async ({ page }) => {
    await apuntar(page, 'Ana, Luis, Marta');
    await separar(page, 'Ana', 'Luis');
    await page.click('#btn-draw');
    await expect(page.locator('.error')).toContainText('no hay ningún reparto posible');
    await separar(page, 'Ana', 'Marta');
    await page.click('#btn-draw');
    await expect(page.locator('.error')).toContainText('Ana no puede regalar a nadie');
    await page.getByRole('button', { name: 'Volver a juntar a Ana y Luis' }).click();
    await expect(page.locator('.error')).toHaveCount(0);
  });

  test('encuentra el reparto aunque solo haya uno o dos posibles', async ({ page }) => {
    // Diez personas en corro: cada una solo puede regalar a las dos de al lado
    const ok = await page.evaluate(() => {
      const ids = Array.from({ length: 10 }, (_, i) => `p${i}`);
      const pairs: string[][] = [];
      for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) if (j - i !== 1 && j - i !== 9) pairs.push([ids[i], ids[j]]);
      // @ts-expect-error función de la página
      const to = drawNames(ids, pairs);
      return to && new Set(Object.values(to)).size === 10 && ids.every((id, i) => [ids[(i + 1) % 10], ids[(i + 9) % 10]].includes(to[id]));
    });
    expect(ok).toBe(true);
  });

  test('pasar el móvil: el nombre solo está en la página con el sobre abierto', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await apuntar(page, 'Ana, Luis, Marta, Zoe');
    await page.click('#btn-draw');
    const { a } = (await repartir(page))[0];
    await page.getByRole('button', { name: 'Abrir aquí el sobre de Ana' }).click();
    await expect(page.locator('#dialog')).not.toContainText('Le haces el regalo a');
    await page.getByRole('button', { name: 'Soy Ana, abrir' }).click();
    await expect(page.locator('#dialog .who')).toHaveText(a);
    await page.getByRole('button', { name: 'Cerrar el sobre' }).click();
    await expect(page.locator('.who')).toHaveCount(0);
    await expect(page.locator('#t-side')).toHaveText('1 de 4 sobres repartidos');
    await expect(page.getByRole('button', { name: 'Abrir aquí el sobre de Ana' })).toBeFocused();

    // Al recargar sigue hecho, y la lista no se puede tocar
    await page.reload();
    await expect(page.locator('#t-side')).toHaveText('1 de 4 sobres repartidos');
    await expect(page.locator('#budget')).toBeDisabled();
  });

  test('el enlace enseña solo ese sobre, con las pistas de quien recibe', async ({ page, browser }) => {
    await apuntar(page, 'Ana, Luis, Marta');
    for (const nombre of ['Ana', 'Luis', 'Marta']) await page.getByLabel(`Pistas para quien regale a ${nombre}`).fill(`Pista de ${nombre} <b>ñ</b>`);
    await page.fill('#budget', '20');
    await page.fill('#date', '2027-01-06');
    await page.fill('#note', 'En casa de Marta');
    await page.click('#btn-draw');
    const { a, enlace } = (await repartir(page))[1];

    // Otra persona, en otro navegador
    const suyo = await (await browser.newContext()).newPage();
    await suyo.goto(enlace);
    await expect(suyo.getByRole('heading', { level: 1 })).toHaveText('Luis, este sobre es tuyo');
    await expect(suyo.locator('#app')).toBeHidden();
    await expect(suyo.locator('#guest')).not.toContainText(`Pista de ${a}`);
    await suyo.getByRole('button', { name: 'Abrir mi sobre' }).click();
    await expect(suyo.locator('.who')).toHaveText(a);
    for (const texto of [`Pista de ${a} <b>ñ</b>`, 'Hasta 20 €', 'El miércoles, 6 de enero', 'En casa de Marta']) await expect(suyo.locator('.card')).toContainText(texto);
    await suyo.context().close();
  });

  test('el email va a su dirección, con su enlace, y se puede corregir con el sorteo hecho', async ({ page }) => {
    const correo = (nombre: string) => page.getByRole('link', { name: `Enviar por email el sobre de ${nombre}` });
    await apuntar(page, 'Ana <ana@correo.es>, Luis, Marta');
    await expect(page.getByLabel('Email de Ana')).toHaveValue('ana@correo.es');
    await page.click('#btn-draw');
    const [deAna] = await repartir(page);
    const url = new URL((await correo('Ana').getAttribute('href'))!);
    expect(url.pathname).toBe('ana@correo.es');
    expect(url.searchParams.get('subject')).toBe('Tu sobre del amigo invisible');
    expect(url.searchParams.get('body')).toContain(deAna.enlace);
    // El enlace que se reenvía no lleva direcciones dentro
    expect(Buffer.from(deAna.enlace.split('#s=')[1], 'base64url').toString()).not.toContain('@');

    await expect(page.locator('#budget')).toBeDisabled();
    await page.getByLabel('Email de Marta').fill('marta@');
    await page.getByLabel('Email de Marta').press('Tab');
    await expect(correo('Marta')).toHaveAttribute('href', /^mailto:\?/);
    await page.getByLabel('Email de Luis').fill('luis@correo.es');
    await page.getByLabel('Email de Luis').press('Tab');
    await expect(correo('Luis')).toHaveAttribute('href', /^mailto:luis@correo\.es\?/);
    expect((await repartir(page))[0].enlace).toBe(deAna.enlace);

    await correo('Luis').evaluate((a) => a.addEventListener('click', (e) => e.preventDefault()));
    await correo('Luis').click();
    await expect(page.locator('#side')).toContainText('Enviado por email');
    await expect(page.locator('#t-side')).toHaveText('1 de 3 sobres repartidos');
  });

  test('un enlace cortado lo dice en vez de quedarse en blanco', async ({ page }) => {
    await page.goto('/myapps/');
    await page.goto(`${URL_APP}#s=WzEsIkx1aX`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Este sobre ha llegado roto');
  });
});
