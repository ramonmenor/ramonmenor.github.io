import { test, expect } from '@playwright/test';

const APPS = [
  'amigo-invisible', 'base64-converter', 'calculadora-propinas', 'color-converter', 'contador-palabras', 'contrasenas',
  'conversor-unidades', 'diferencia-fechas', 'dividir-cuenta', 'habitos', 'hash-uuid', 'herramientas-externas',
  'json-formatter', 'lorem-ipsum', 'mis-servidores', 'notas-privadas', 'panel-control', 'pomodoro',
  'porcentajes', 'sql-formatter',
];

test('ninguna app tiene scroll horizontal ni errores de JavaScript', async ({ page }) => {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(`${page.url()}: ${e.message}`));
  for (const app of APPS) {
    await page.goto(`/apps/${app}/index.html`);
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sobra, app).toBeLessThanOrEqual(0);
  }
  expect(errores).toEqual([]);
});

test('el conversor convierte temperaturas', async ({ page }) => {
  await page.goto('/apps/conversor-unidades/index.html');
  await page.locator('#tabs button', { hasText: 'Temperatura' }).click();
  await page.selectOption('#unitA', { label: 'Celsius' });
  await page.selectOption('#unitB', { label: 'Fahrenheit' });
  await page.fill('#value', '100');
  await expect(page.locator('#result')).toContainText('212');
});

test('la diferencia entre fechas cuenta años, meses y días', async ({ page }) => {
  await page.goto('/apps/diferencia-fechas/index.html');
  await page.fill('#date1', '2024-01-31');
  await page.fill('#date2', '2025-03-01');
  await expect(page.locator('#days')).toContainText('395');
  await expect(page.locator('#years')).toHaveText('1');
  await expect(page.locator('#months')).toHaveText('1');
  await expect(page.locator('#restDays')).toHaveText('1');
});

test('el formateador SQL respeta LEFT JOIN, funciones y textos', async ({ page }) => {
  await page.goto('/apps/sql-formatter/index.html');
  await page.fill('#sql-input', "select count(a, b) from t left join u on t.id = u.id where n = 'from  aquí'");
  await page.click('#btn-format');
  const salida = page.locator('#sql-output');
  await expect(salida).toContainText('LEFT JOIN u');
  await expect(salida).toContainText('COUNT(a, b)');
  await expect(salida).toContainText("'from  aquí'");
});

test('la calculadora de contraste WCAG da 21:1 con blanco y negro', async ({ page }) => {
  await page.goto('/apps/color-converter/index.html');
  await page.fill('#hex-text', '#000000');
  await page.fill('#bg-text', '#ffffff');
  await expect(page.locator('#ratio')).toContainText('21');
});

test('dividir cuenta reparte los céntimos sin perder ninguno', async ({ page }) => {
  await page.goto('/apps/dividir-cuenta/index.html');
  const total = await page.locator('#footer-total').innerText();
  await page.fill('#input-item-name', 'Café');
  await page.fill('#input-item-price', '10');
  await page.click('#form-add-item button[type="submit"]');
  await expect(page.locator('#footer-total')).not.toHaveText(total);
  await expect(page.locator('#match-status')).toContainText('Suma exacta comprobada');
});

test('dividir cuenta: tocar un nombre cambia quién paga el plato', async ({ page }) => {
  await page.goto('/apps/dividir-cuenta/index.html');
  const linea = page.locator('#items-container .line').first();
  await expect(linea.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true');

  await linea.getByRole('button', { name: 'Ramón', exact: true }).click();
  await expect(linea.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'false');
  // 6,50 de las bravas + 12,00 de la hamburguesa + 2,50 de su parte de las cañas
  await expect(page.locator('.payer').first()).toContainText('21,00');
  await expect(page.locator('#match-status')).toContainText('Suma exacta comprobada');
});

test('dividir cuenta: al cambiar un nombre conserva sus platos', async ({ page }) => {
  await page.goto('/apps/dividir-cuenta/index.html');
  await page.getByRole('button', { name: 'Amigo 1', exact: true }).first().click();
  await page.keyboard.type('Lucía');
  await page.keyboard.press('Enter');
  const lucia = page.locator('.payer', { hasText: 'Lucía' });
  await expect(lucia).toContainText('Pizza Cuatro Quesos');
  await expect(lucia).toContainText('16,17');
});

test('dividir cuenta: el importe del ticket es el de la línea, no el de cada unidad', async ({ page }) => {
  await page.goto('/apps/dividir-cuenta/index.html');
  page.on('dialog', (d) => d.accept());
  await page.click('#btn-reset');
  await page.click('#btn-open-scanner');
  await page.click('#tab-scan-text');
  await page.fill('#textarea-ticket-raw', '1 Pastel de verduras 8,50\n2 Cerveza 5,00\n3 Cañas 2,00 6,00\nTOTAL 19,50');
  await page.click('#btn-parse-text');
  await page.click('#btn-apply-scanned-items');
  await expect(page.locator('#items-container .line')).toHaveCount(3);
  await expect(page.locator('#footer-total')).toContainText('19,50');
});
