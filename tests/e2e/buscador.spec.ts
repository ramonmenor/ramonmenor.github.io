import { test, expect, type Page } from '@playwright/test';

const dialog = (page: Page) => page.locator('#rm-palette [role="dialog"], #rm-palette[role="dialog"]').first();

async function buscar(page: Page, texto: string) {
  await page.keyboard.press('Control+k');
  await expect(dialog(page)).toBeVisible();
  await dialog(page).locator('input').fill(texto);
}

test.describe('Buscador rápido', () => {
  test('encuentra una app sin tildes y la abre con Intro', async ({ page }) => {
    await page.goto('/myapps/');
    await buscar(page, 'habitos');
    await expect(dialog(page)).toContainText('Hábitos & Rutinas');
    await page.keyboard.press('Enter');
    await page.waitForURL('**/apps/habitos/**');
    await expect(page.locator('.rm-app-title')).toHaveText('Hábitos & Rutinas');
  });

  test('resuelve cálculos, unidades y porcentajes', async ({ page }) => {
    await page.goto('/myapps/');
    await page.keyboard.press('Control+k');
    const input = dialog(page).locator('input');
    for (const [pregunta, respuesta] of [
      ['20% de 150', '30'],
      ['80 + 21%', '96,8'],
      ['(2 + 3) * 4', '20'],
      ['10 km a millas', '6,21'],
      ['1.500 / 3', '500'],
    ]) {
      await input.fill(pregunta);
      await expect(dialog(page)).toContainText(respuesta);
    }
  });

  test('"tema" cambia el modo claro y no cierra el sistema', async ({ page }) => {
    await page.goto('/myapps/');
    await buscar(page, 'tema');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page).toHaveURL(/myapps/);
  });

  test('Esc lo cierra y "/" se puede escribir en un campo', async ({ page }) => {
    await page.goto('/apps/json-formatter/index.html');
    await buscar(page, 'x');
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();

    const area = page.locator('textarea').first();
    await area.click();
    await page.keyboard.type('/a');
    await expect(area).toHaveValue('/a');
    await expect(dialog(page)).toBeHidden();
  });
});
