import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { collect, expect, signUp, test } from './support';

/** Each page with what tells that its data is on screen. */
const PUBLIC_PAGES: [path: string, ready: (page: Page) => Locator][] = [
  ['/', (page) => page.getByRole('link', { name: /Crear cuenta gratis/ })],
  ['/explorar?q=apollo', (page) => page.getByRole('article')],
  ['/manual', (page) => page.getByRole('heading', { name: 'Qué es Órbita' })],
  ['/login', (page) => page.getByRole('button', { name: 'Iniciar sesión', exact: true })],
];

/** No serious accessibility problem and nothing wider than a small phone. */
async function check(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const serious = violations
    .filter(({ impact }) => impact === 'serious' || impact === 'critical')
    .map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`);
  expect(serious).toEqual([]);

  await page.setViewportSize({ width: 360, height: 740 });
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(360);
}

for (const [path, ready] of PUBLIC_PAGES) {
  test(`quality of ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(ready(page).first()).toBeVisible();
    await check(page);
  });
}

test('quality of the collections', async ({ page }) => {
  await signUp(page);
  await collect(page, 'nebula', 'Nebulosas E2E');
  await page.getByRole('link', { name: 'Colecciones', exact: true }).click();
  await expect(page.getByRole('link', { name: /Nebulosas E2E/ })).toBeVisible();
  await check(page);

  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole('link', { name: /Nebulosas E2E/ }).click();
  await expect(page.getByRole('link', { name: 'Exhibición' })).toBeVisible();
  await check(page);
});
