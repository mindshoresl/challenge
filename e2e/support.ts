import { type BrowserContext, expect, type Page, test as base } from '@playwright/test';

const PICTURE =
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#334155"/></svg>';

/** The browser gets every NASA picture from here, without network. */
export async function fakeNasaImages(context: BrowserContext): Promise<void> {
  await context.route(/^https:\/\/[a-z0-9.-]+\.nasa\.gov\//, (route) =>
    route.fulfill({ contentType: 'image/svg+xml', body: PICTURE }),
  );
}

/** Every test also fails if the content security policy blocks something. */
export const test = base.extend({
  context: async ({ context }, use) => {
    const blocked: string[] = [];
    // The browser event, because the wording of the console messages varies.
    await context.exposeFunction('reportBlocked', (violation: string) => blocked.push(violation));
    await context.addInitScript(() => {
      const { reportBlocked } = window as unknown as { reportBlocked: (violation: string) => void };
      document.addEventListener('securitypolicyviolation', (event) => {
        reportBlocked(`${event.violatedDirective} ${event.blockedURI}`);
      });
    });
    await fakeNasaImages(context);

    await use(context);

    expect(blocked).toEqual([]);
  },
});

/** The name every new account shows in the header. */
export const DISPLAY_NAME = 'Persona E2E';

/** Signs up a new person, so each test starts from an empty account. Returns the email. */
export async function signUp(page: Page): Promise<string> {
  const email = `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  await page.goto('/registro');
  await page.getByLabel('Nombre visible').fill(DISPLAY_NAME);
  await page.getByLabel('Correo electrónico').fill(email);
  await page.getByLabel(/^Contraseña/).fill('una-clave-larga-e2e');
  await page.getByRole('button', { name: 'Crear cuenta', exact: true }).click();
  await expect(page.getByRole('link', { name: DISPLAY_NAME })).toBeVisible();
  return email;
}

/** Searches the archive and saves every result in one new collection. */
export async function collect(page: Page, text: string, name: string): Promise<void> {
  await page.goto(`/explorar?q=${encodeURIComponent(text)}`);
  const cards = page.getByRole('article');
  await expect(cards.first()).toBeVisible();

  const count = await cards.count();
  for (let index = 0; index < count; index += 1) {
    const card = cards.nth(index);
    await card.getByRole('button', { name: 'Guardar' }).click();
    const picker = page.getByRole('dialog');
    if (index === 0) {
      await picker.getByText('Nueva colección').click();
      await picker.getByLabel('Nombre').fill(name);
      await picker.getByRole('button', { name: 'Crear y guardar' }).click();
      await expect(picker.getByText(`Guardada en «${name}»`)).toBeVisible();
    } else {
      // A click, not `check()`: the box is controlled and turns on a moment later, with the
      // optimistic update. `check()` reads it right away and fails; the assertion waits.
      await picker.getByLabel(name).click();
      await expect(picker.getByLabel(name)).toBeChecked();
    }
    await picker.getByRole('button', { name: 'Listo' }).click();
    await expect(card.getByRole('button', { name: 'Guardada' })).toBeVisible();
  }
}

export { expect };
