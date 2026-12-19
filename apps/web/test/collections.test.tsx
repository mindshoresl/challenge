import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { makeStore } from '../src/app/store';
import CollectionsPage from '../src/pages/CollectionsPage';
import ImagePage from '../src/pages/ImagePage';
import { ToastProvider } from '../src/shared/ui/Toast';
import { server } from './server';

const user = { id: 'u1', email: 'ana@example.com', displayName: 'Ana' };

const collection = (id: string, name: string) => ({
  id,
  name,
  description: '',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  imageCount: 1,
  thumbnails: [],
});

const list = (items: unknown[]) =>
  HttpResponse.json({ items, page: 1, pageSize: 50, total: items.length });

const image = {
  id: 'img-1',
  source: 'LIBRARY',
  sourceId: 'PIA1',
  title: 'Atardecer en Marte',
  description: null,
  takenAt: null,
  mission: null,
  rover: null,
  camera: null,
  sol: null,
  thumbUrl: 'https://images-assets.nasa.gov/thumb.jpg',
  mediumUrl: 'https://images-assets.nasa.gov/medium.jpg',
  originalUrl: 'https://images-assets.nasa.gov/orig.jpg',
  credit: 'NASA',
  keywords: [],
  collectionIds: ['c1'],
};

function renderPage(page: ReactNode, path = '/', pattern = '/') {
  render(
    <Provider store={makeStore({ status: 'authenticated', accessToken: 'token', user })}>
      <ToastProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={pattern} element={page} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </Provider>,
  );
}

async function openPicker() {
  server.use(
    // The detail page also asks for the AI context, which nobody has generated here.
    http.get('*/api/images/:id/enrichment', () => new HttpResponse(null, { status: 404 })),
    // And for the tags of the image, which has none.
    http.get('*/api/images/:id/tags', () => HttpResponse.json({ items: [] })),
    http.get('*/api/tags', () => list([])),
    http.get('*/api/images/:id', () => HttpResponse.json(image)),
    http.get('*/api/collections', () =>
      list([collection('c1', 'Marte'), collection('c2', 'Favoritas')]),
    ),
  );
  renderPage(<ImagePage />, '/imagenes/img-1', '/imagenes/:id');
  await userEvent.click(await screen.findByRole('button', { name: 'Guardada' }));
  return screen.findByRole('checkbox', { name: 'Favoritas' });
}

describe('collection picker', () => {
  it('marks the collections that hold the image and adds it to another one', async () => {
    let added: unknown;
    server.use(
      http.post('*/api/collections/c2/items', async ({ request }) => {
        added = await request.json();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const favorites = await openPicker();

    expect(screen.getByRole('checkbox', { name: 'Marte' })).toBeChecked();
    expect(favorites).not.toBeChecked();

    await userEvent.click(favorites);

    await waitFor(() => expect(added).toEqual({ imageId: 'img-1' }));
    expect(favorites).toBeChecked();
  });

  it('reverts the change and says so when saving fails', async () => {
    server.use(
      http.post('*/api/collections/c2/items', async () => {
        await delay(300);
        return HttpResponse.json(
          {
            error: {
              code: 'INTERNAL_ERROR',
              message: 'No se pudo guardar',
              details: [],
              requestId: 'r1',
            },
          },
          { status: 500 },
        );
      }),
    );
    const favorites = await openPicker();

    await userEvent.click(favorites);
    // The store notifies on the next frame, so the optimistic change is not immediate.
    await waitFor(() => expect(favorites).toBeChecked());

    await waitFor(() => expect(favorites).not.toBeChecked());
    expect(screen.getByRole('alert', { hidden: true })).toHaveTextContent('No se pudo guardar');
  });
});

describe('collection list', () => {
  it('shows a loading state and then the collections', async () => {
    server.use(http.get('*/api/collections', () => list([collection('c1', 'Marte')])));
    renderPage(<CollectionsPage />);

    expect(screen.getByText('Cargando')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /Marte/ })).toBeInTheDocument();
    expect(screen.getByText('1 imagen')).toBeInTheDocument();
  });

  it('invites to create the first one', async () => {
    server.use(http.get('*/api/collections', () => list([])));
    renderPage(<CollectionsPage />);

    expect(await screen.findByText('Todavía no tienes colecciones')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nueva colección' })).toBeInTheDocument();
  });

  it('lets retry after an error', async () => {
    server.use(http.get('*/api/collections', () => HttpResponse.json({}, { status: 500 })));
    renderPage(<CollectionsPage />);

    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeEnabled();
  });
});
