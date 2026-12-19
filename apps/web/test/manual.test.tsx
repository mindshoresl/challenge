import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeAll, describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/features/manual';
import ManualPage from '../src/pages/ManualPage';

// jsdom does not scroll, and the page restores the scroll on every navigation.
beforeAll(() => {
  window.scrollTo = () => {};
});

function open(path: string) {
  const router = createMemoryRouter([{ path: 'manual/:chapter?', element: <ManualPage /> }], {
    initialEntries: [path],
  });
  render(<RouterProvider router={router} />);
}

const title = () => screen.getByRole('heading', { level: 1 });
const index = () => screen.getByRole('navigation', { name: 'Capítulos' });
const pager = () => screen.getByRole('navigation', { name: 'Capítulo anterior y siguiente' });

describe('manual', () => {
  it('opens on the first chapter and links back to the application', () => {
    open('/manual');

    expect(title()).toHaveTextContent('Qué es Órbita');
    expect(screen.getByRole('link', { name: 'Ir a la aplicación' })).toHaveAttribute('href', '/');
    expect(within(pager()).queryByRole('link', { name: /Anterior/ })).not.toBeInTheDocument();
  });

  it('moves between chapters with the index and the previous and next links', async () => {
    open('/manual');

    await userEvent.click(within(index()).getByRole('link', { name: 'Colecciones' }));
    expect(title()).toHaveTextContent('Colecciones');
    expect(document.title).toBe('Colecciones · Manual · Órbita');

    await userEvent.click(within(pager()).getByRole('link', { name: /Siguiente/ }));
    expect(title()).toHaveTextContent('Tags');
  });

  it('offers the first chapter when the address has no chapter', () => {
    open('/manual/nada');

    expect(screen.getByRole('link', { name: 'Ir al primer capítulo' })).toBeInTheDocument();
  });

  it('has a different address for every chapter and anchor for every section', () => {
    const slugs = CHAPTERS.map((chapter) => chapter.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const { sections } of CHAPTERS) {
      const ids = sections.map((section) => section.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});
