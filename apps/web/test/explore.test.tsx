import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { makeStore } from '../src/app/store';
import ExplorePage from '../src/pages/ExplorePage';
import { server } from './server';

const image = {
  id: 'img-1',
  source: 'LIBRARY',
  sourceId: 'PIA1',
  title: 'Atardecer en Marte',
  description: null,
  takenAt: '2020-01-01T00:00:00.000Z',
  mission: null,
  rover: null,
  camera: null,
  sol: null,
  thumbUrl: 'https://images-assets.nasa.gov/thumb.jpg',
  mediumUrl: 'https://images-assets.nasa.gov/medium.jpg',
  originalUrl: 'https://images-assets.nasa.gov/orig.jpg',
  credit: 'NASA',
  keywords: [],
};

const results = (items: unknown[]) =>
  HttpResponse.json({ items, page: 1, pageSize: 24, total: items.length, stale: false });

const filters = {
  rovers: [
    { id: 'curiosity', name: 'Curiosity', cameras: [{ id: 'MAST_LEFT', name: 'Mastcam' }] },
    { id: 'perseverance', name: 'Perseverance', cameras: [{ id: 'MCZ_LEFT', name: 'Mastcam-Z' }] },
  ],
  missions: [{ id: 'apollo', name: 'Apolo' }],
};

function CurrentSearch() {
  return <output data-testid="url">{useLocation().search}</output>;
}

function renderPage(url = '/explorar') {
  render(
    <Provider store={makeStore({ status: 'anonymous', accessToken: null, user: null })}>
      <MemoryRouter initialEntries={[url]}>
        <ExplorePage />
        <CurrentSearch />
      </MemoryRouter>
    </Provider>,
  );
}

beforeEach(() => {
  server.use(http.get('*/api/images/filters', () => HttpResponse.json(filters)));
});

describe('ExplorePage', () => {
  it('shows a loading state and then the images', async () => {
    server.use(http.get('*/api/images/search', () => results([image])));
    renderPage();

    expect(screen.getByText('Buscando imágenes…')).toBeInTheDocument();
    expect(await screen.findByRole('img', { name: 'Atardecer en Marte' })).toBeInTheDocument();
    expect(screen.getByText('1 resultados')).toBeInTheDocument();
  });

  it('suggests searches when nothing matches', async () => {
    server.use(http.get('*/api/images/search', () => results([])));
    renderPage('/explorar?q=nada');

    expect(await screen.findByText('No encontramos imágenes')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Nebulosas' })).toBeInTheDocument();
  });

  it('shows the server message and lets retry', async () => {
    server.use(
      http.get('*/api/images/search', () =>
        HttpResponse.json(
          {
            error: {
              code: 'NASA_UNAVAILABLE',
              message: 'NASA no responde',
              details: [],
              requestId: 'r1',
            },
          },
          { status: 503 },
        ),
      ),
    );
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('NASA no responde');
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeEnabled();
  });

  it('sends the filters written in the URL', async () => {
    let received = '';
    server.use(
      http.get('*/api/images/search', ({ request }) => {
        received = new URL(request.url).search;
        return results([image]);
      }),
    );
    renderPage('/explorar?mode=mars&rover=perseverance&camera=MCZ_LEFT&sol=1000');

    await screen.findByRole('img', { name: 'Atardecer en Marte' });

    expect(Object.fromEntries(new URLSearchParams(received))).toEqual({
      mode: 'mars',
      rover: 'perseverance',
      camera: 'MCZ_LEFT',
      sol: '1000',
      page: '1',
    });
  });

  it('clears the camera when the rover changes', async () => {
    server.use(http.get('*/api/images/search', () => results([image])));
    renderPage('/explorar?mode=mars&rover=curiosity&camera=MAST_LEFT');
    await screen.findByRole('img', { name: 'Atardecer en Marte' });

    expect(screen.getByRole('option', { name: 'Mars 2020 · Perseverance' })).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Misión (rover)'), 'perseverance');

    expect(screen.getByTestId('url')).toHaveTextContent('?mode=mars&rover=perseverance');
    expect(screen.getByTestId('url')).not.toHaveTextContent('camera');
  });

  it('explains an invalid combination without calling the API', () => {
    renderPage('/explorar?yearFrom=2021&yearTo=2020');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'El año final no puede ser anterior al inicial',
    );
  });
});
