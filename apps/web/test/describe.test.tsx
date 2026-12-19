import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { makeStore } from '../src/app/store';
import ExplorePage from '../src/pages/ExplorePage';
import { server } from './server';

const user = { id: 'u1', email: 'ana@example.com', displayName: 'Ana' };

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
  collectionIds: [],
  similarity: 0.8,
};

const results = (items: unknown[], mode: 'semantic' | 'text' = 'semantic') =>
  HttpResponse.json({ items, page: 1, pageSize: 24, total: items.length, catalogSize: 1500, mode });

const respond = (handler: () => Response | Promise<Response>) =>
  server.use(http.get('*/api/images/semantic-search', handler));

function renderPage(url: string, status: 'authenticated' | 'anonymous' = 'authenticated') {
  const session =
    status === 'authenticated'
      ? { status, accessToken: 'token', user }
      : { status, accessToken: null, user: null };

  render(
    <Provider store={makeStore(session)}>
      <MemoryRouter initialEntries={[url]}>
        <ExplorePage />
      </MemoryRouter>
    </Provider>,
  );
}

const URL_WITH_QUERY = '/explorar?mode=describe&q=atardeceres';

describe('search by description', () => {
  it('asks to sign in without a session', () => {
    renderPage(URL_WITH_QUERY, 'anonymous');

    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  it('searches when an example is pressed, with loading and results', async () => {
    // The response is held back so that the loading state can be observed.
    let release = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    respond(async () => {
      await gate;
      return results([image]);
    });
    renderPage('/explorar?mode=describe');

    await userEvent.click(screen.getByRole('button', { name: 'Atardeceres en Marte' }));

    expect(screen.getByText('Buscando imágenes…')).toBeInTheDocument();
    release();
    expect(await screen.findByRole('img', { name: 'Atardecer en Marte' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('catálogo de 1500 imágenes');
    expect(screen.getByRole('searchbox')).toHaveValue('Atardeceres en Marte');
  });

  it('offers the Archive when nothing matches', async () => {
    respond(() => results([]));
    renderPage(URL_WITH_QUERY);

    expect(
      await screen.findByRole('link', { name: 'Buscar lo mismo en el Archivo NASA' }),
    ).toHaveAttribute('href', '/explorar?q=atardeceres');
  });

  it('shows the server message and lets retry', async () => {
    respond(() =>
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
    );
    renderPage(URL_WITH_QUERY);

    expect(await screen.findByRole('alert')).toHaveTextContent('El servicio de IA no responde');
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeEnabled();
  });

  it('warns when words are being compared', async () => {
    respond(() => results([image], 'text'));
    renderPage(URL_WITH_QUERY);

    expect(await screen.findByText(/conviene escribir en inglés/)).toBeInTheDocument();
  });

  it('validates before searching', async () => {
    renderPage('/explorar?mode=describe');

    await userEvent.type(screen.getByRole('searchbox'), 'ab{Enter}');

    expect(screen.getByRole('searchbox')).toHaveAccessibleDescription(/al menos 3 letras/);
  });
});
