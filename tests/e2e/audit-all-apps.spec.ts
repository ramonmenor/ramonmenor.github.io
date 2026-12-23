import { test, expect } from '@playwright/test';

const allApps = [
  { id: 'dividir-cuenta', url: '/apps/dividir-cuenta/index.html' },
  { id: 'amigo-invisible', url: '/apps/amigo-invisible/index.html' },
  { id: 'notas-privadas', url: '/apps/notas-privadas/index.html' },
  { id: 'habitos', url: '/apps/habitos/index.html' },
  { id: 'json-formatter', url: '/apps/json-formatter/index.html' },
  { id: 'sql-formatter', url: '/apps/sql-formatter/index.html' },
  { id: 'hash-uuid', url: '/apps/hash-uuid/index.html' },
  { id: 'color-converter', url: '/apps/color-converter/index.html' },
  { id: 'pomodoro', url: '/apps/pomodoro/index.html' },
  { id: 'base64-converter', url: '/apps/base64-converter/index.html' },
  { id: 'mis-servidores', url: '/apps/mis-servidores/index.html' },
  { id: 'herramientas-externas', url: '/apps/herramientas-externas/index.html' },
  { id: 'panel-control', url: '/apps/panel-control/index.html' }
];

test('audit every single app for errors and functionality', async ({ page }) => {
  const errors: { app: string; errors: string[] }[] = [];

  for (const app of allApps) {
    const appErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        appErrors.push(`[CONSOLE_ERROR] ${msg.text()}`);
      }
    });
    page.on('pageerror', err => {
      appErrors.push(`[UNCAUGHT_EXCEPTION] ${err.message}`);
    });
    page.on('response', resp => {
      if (resp.status() >= 400) {
        appErrors.push(`[HTTP_${resp.status()}] ${resp.url()}`);
      }
    });

    console.log(`Auditing: ${app.id} (${app.url})`);
    const resp = await page.goto(app.url);
    console.log(`Status for ${app.id}: ${resp?.status()}`);

    // Wait 500ms for scripts to execute
    await page.waitForTimeout(500);

    if (appErrors.length > 0) {
      errors.push({ app: app.id, errors: [...appErrors] });
      console.log(`ERRORS in ${app.id}:`, appErrors);
    }
  }

  console.log('--- AUDIT COMPLETE ---');
  console.log('Total apps with errors:', errors.length);
  if (errors.length > 0) {
    console.log(JSON.stringify(errors, null, 2));
  }
});
