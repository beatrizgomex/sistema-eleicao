import { expect, test } from '@playwright/test';

test('abre no login', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator('h1')).toContainText('Entrar');
});

test('rota protegida sem login volta para o login guardando a tela pedida', async ({ page }) => {
  await page.goto('/chefe/home');

  await expect(page).toHaveURL(/\/login\?voltarPara=%2Fchefe%2Fhome$/);
});

test('a tela Sobre é pública e mostra os integrantes', async ({ page }) => {
  await page.goto('/sobre');

  await expect(page.locator('app-integrantes ion-title')).toContainText('Sobre');
  await expect(page.locator('app-integrantes ion-list').first()).toContainText('Caio Contursi');
});

test('apuração parcial sem login volta para o login guardando a tela pedida', async ({ page }) => {
  await page.goto('/apuracao/parcial');

  await expect(page).toHaveURL(/\/login\?voltarPara=%2Fapuracao%2Fparcial$/);
});
