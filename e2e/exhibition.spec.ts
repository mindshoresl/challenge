import { collect, DISPLAY_NAME, expect, fakeNasaImages, signUp, test } from './support';

test('publishes an exhibition, a visitor walks it, and it is taken down', async ({
  page,
  browser,
  baseURL,
  request,
}) => {
  const email = await signUp(page);
  await collect(page, 'nebula', 'Nebulosas E2E');
  await page.getByRole('link', { name: 'Colecciones', exact: true }).click();
  await page.getByRole('link', { name: /Nebulosas E2E/ }).click();
  await page.getByRole('link', { name: 'Exhibición' }).click();

  await page.getByRole('button', { name: 'Proponer con IA' }).click();
  await expect(page.getByLabel('Título')).not.toHaveValue('');
  await page.getByLabel('Título').fill('Tres nebulosas');
  await page.getByRole('button', { name: 'Publicar', exact: true }).click();

  const published = page.getByRole('region', { name: 'Exhibición publicada' });
  const link = await published.getByRole('link').getAttribute('href');
  const slug = link?.split('/').pop() ?? '';

  // The public answer has only the exhibition, nothing of the person who made it.
  const body = await (await request.get(`/api/exhibitions/${slug}`)).text();
  expect(Object.keys(JSON.parse(body)).sort()).toEqual([
    'aiAssisted',
    'introduction',
    'items',
    'publishedAt',
    'title',
  ]);
  for (const secret of [email, DISPLAY_NAME, 'Nebulosas E2E']) {
    expect(body).not.toContain(secret);
  }

  const visitor = await browser.newContext({ baseURL });
  await fakeNasaImages(visitor);
  const visit = await visitor.newPage();
  await visit.goto(link!);
  await expect(visit.getByRole('heading', { name: 'Tres nebulosas' })).toBeVisible();
  await expect(visit.getByText(/^1 de \d+$/)).toBeVisible();
  await visit.getByRole('button', { name: 'Siguiente' }).click();
  await expect(visit.getByText(/^2 de \d+$/)).toBeVisible();

  await published.getByRole('button', { name: 'Retirar' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Retirar' }).click();
  await expect(published).toBeHidden();

  await visit.reload();
  await expect(visit.getByText('Esta exhibición no está disponible')).toBeVisible();
  await visitor.close();
});
