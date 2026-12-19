import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { makeStore } from '../src/app/store';
import { CompareTray } from '../src/features/comparison';
import ComparePage from '../src/pages/ComparePage';
import ExplorePage from '../src/pages/ExplorePage';
import { server } from './server';

const user = { id: 'u1', email: 'ana@example.com', displayName: 'Ana' };

const image = (index: number) => ({
  id: `img-${index}`,
  source: 'LIBRARY',
  sourceId: `PIA${index}`,
  title: `Imagen ${index}`,
  description: null,
  takenAt: null,
  mission: null,
  rover: null,
  camera: null,
  sol: null,
  thumbUrl: `https://images-assets.nasa.gov/${index}-thumb.jpg`,
  mediumUrl: `https://images-assets.nasa.gov/${index}-medium.jpg`,
  originalUrl: `https://images-assets.nasa.gov/${index}-orig.jpg`,
  credit: null,
  keywords: [],
});

const toggle = (index: number) => screen.getByRole('button', { name: `Comparar Imagen ${index}` });

function renderCompare(url: string) {
  render(
    <Provider store={makeStore({ status: 'authenticated', accessToken: 'token', user })}>
      <MemoryRouter initialEntries={[url]}>
        <ComparePage />
      </MemoryRouter>
    </Provider>,
  );
}

describe('comparison', () => {
  it('chooses up to four images and lets remove them from the tray', async () => {
    server.use(
      http.get('*/api/images/filters', () => HttpResponse.json({ rovers: [], missions: [] })),
      http.get('*/api/images/search', () =>
        HttpResponse.json({
          items: [1, 2, 3, 4, 5].map(image),
          page: 1,
          pageSize: 24,
          total: 5,
          stale: false,
        }),
      ),
      // Read by the tray. Declared last, so it does not capture the routes above.
      http.get('*/api/images/:id', ({ params }) =>
        HttpResponse.json(image(Number(String(params.id).replace('img-', '')))),
      ),
    );
    render(
      <Provider store={makeStore({ status: 'anonymous', accessToken: null, user: null })}>
        <MemoryRouter initialEntries={['/explorar']}>
          <ExplorePage />
          <CompareTray />
        </MemoryRouter>
      </Provider>,
    );
    await screen.findByRole('img', { name: 'Imagen 1' });

    for (const index of [1, 2, 3, 4]) await userEvent.click(toggle(index));

    expect(screen.getByText('4 de 4')).toBeInTheDocument();
    expect(toggle(5)).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Ver comparación' })).toHaveAttribute(
      'href',
      '/comparar?ids=img-1,img-2,img-3,img-4',
    );

    await userEvent.click(
      await screen.findByRole('button', { name: 'Quitar Imagen 2 de la comparación' }),
    );

    expect(screen.getByText('3 de 4')).toBeInTheDocument();
    expect(toggle(2)).toHaveAttribute('aria-pressed', 'false');
    expect(toggle(5)).toBeEnabled();
  });

  it('does not show the tray on the home, and keeps the choice', async () => {
    server.use(
      http.get('*/api/images/filters', () => HttpResponse.json({ rovers: [], missions: [] })),
      http.get('*/api/images/search', () =>
        HttpResponse.json({ items: [image(1)], page: 1, pageSize: 24, total: 1, stale: false }),
      ),
    );
    render(
      <Provider store={makeStore({ status: 'anonymous', accessToken: null, user: null })}>
        {/* The explorer under the address of the home: the tray only looks at the address. */}
        <MemoryRouter initialEntries={['/']}>
          <ExplorePage />
          <CompareTray />
        </MemoryRouter>
      </Provider>,
    );
    await screen.findByRole('img', { name: 'Imagen 1' });

    await userEvent.click(toggle(1));

    expect(toggle(1)).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.queryByRole('complementary', { name: 'Imágenes para comparar' }),
    ).not.toBeInTheDocument();
  });

  it('asks to choose images when the URL cannot be compared', () => {
    renderCompare('/comparar?ids=img-1');

    expect(screen.getByText('No hay imágenes para comparar')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Explorar las imágenes' })).toBeInTheDocument();
  });

  it('shows a loading state, the server error and lets retry', async () => {
    let fail = true;
    server.use(
      http.get('*/api/images/:id', ({ params }) =>
        fail
          ? HttpResponse.json(
              {
                error: {
                  code: 'NOT_FOUND',
                  message: 'La imagen no existe',
                  details: [],
                  requestId: 'r1',
                },
              },
              { status: 404 },
            )
          : HttpResponse.json(image(Number(String(params.id).replace('img-', '')))),
      ),
    );
    renderCompare('/comparar?ids=img-1,img-2');

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(await screen.findByText('La imagen no existe')).toBeInTheDocument();

    fail = false;
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByRole('table')).toBeInTheDocument();
  });

  it('keeps the images on screen when the AI fails', async () => {
    server.use(
      http.get('*/api/images/img-1', () => HttpResponse.json(image(1))),
      http.get('*/api/images/img-2', () => HttpResponse.json(image(2))),
      http.post('*/api/comparisons', () =>
        HttpResponse.json(
          {
            error: {
              code: 'AI_UNAVAILABLE',
              message: 'El servicio de IA no responde',
              details: [],
              requestId: 'r1',
            },
          },
          { status: 503 },
        ),
      ),
    );
    renderCompare('/comparar?ids=img-1,img-2');

    await userEvent.click(await screen.findByRole('button', { name: 'Analizar con IA' }));

    expect(await screen.findByText('El servicio de IA no responde')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeEnabled();
    expect(screen.getAllByRole('img', { name: 'Imagen 1' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('slider')).toBeInTheDocument();
  });
});
