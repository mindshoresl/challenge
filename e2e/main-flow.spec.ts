import { expect, signUp, test } from './support';

test('a visitor searches and reads the AI context, and signs in only to save', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Colecciones', exact: true })).toHaveCount(0);

  await page.goto('/explorar?q=apollo');
  await page.getByRole('link', { name: /Apollo Lunar Module/ }).click();
  await page.getByRole('button', { name: 'Generar contexto' }).click();
  await expect(page.getByRole('heading', { name: 'Datos curiosos' })).toBeVisible();

  await page.getByRole('link', { name: 'Guardar' }).click();
  await expect(page).toHaveURL(/\/login\?next=/);
});

test('signs up, searches, saves and asks for the AI context', async ({ page }) => {
  await signUp(page);

  await page.getByRole('link', { name: 'Explorar', exact: true }).click();
  await page.getByLabel('Texto').fill('odyssey');
  await expect(page.getByRole('article')).toHaveCount(1);

  const card = page.getByRole('article').filter({ hasText: 'Mars Odyssey Orbiter' });
  await card.getByRole('button', { name: 'Guardar' }).click();
  const picker = page.getByRole('dialog');
  await picker.getByText('Nueva colección').click();
  await picker.getByLabel('Nombre').fill('Recorrido E2E');
  await picker.getByRole('button', { name: 'Crear y guardar' }).click();
  await expect(picker.getByText('Guardada en «Recorrido E2E»')).toBeVisible();
  await picker.getByRole('button', { name: 'Listo' }).click();
  await expect(card.getByRole('button', { name: 'Guardada' })).toBeVisible();

  await card.getByRole('link').click();
  await page.getByRole('button', { name: 'Generar contexto' }).click();
  await expect(page.getByRole('heading', { name: 'Datos curiosos' })).toBeVisible();
});
