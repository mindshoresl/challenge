import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { makeStore } from '../src/app/store';
import ImagePage from '../src/pages/ImagePage';
import { ToastProvider } from '../src/shared/ui/Toast';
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
};

const enrichment = {
  imageId: 'img-1',
  model: 'mock',
  createdAt: '2026-01-01T00:00:00.000Z',
  content: {
    summary: 'Un atardecer <b>azulado</b>.',
    curiosities: ['Uno', 'Dos', 'Tres'],
    historicalContext: 'Tomada por un rover.',
    caveat: null,
  },
};

const failure = (status: number, code: string, message: string) =>
  HttpResponse.json({ error: { code, message, details: [], requestId: 'r1' } }, { status });

const notGenerated = () => failure(404, 'NOT_FOUND', 'Todavía no hay contexto para esta imagen');

function renderPage(signedIn = true) {
  const session = signedIn
    ? ({ status: 'authenticated', accessToken: 'token', user } as const)
    : ({ status: 'anonymous', accessToken: null, user: null } as const);
  render(
    <Provider store={makeStore(session)}>
      <ToastProvider>
        <MemoryRouter initialEntries={['/imagenes/img-1']}>
          <Routes>
            <Route path="/imagenes/:id" element={<ImagePage />} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </Provider>,
  );
}

const generateButton = () => screen.findByRole('button', { name: 'Generar contexto' });

beforeEach(() => {
  server.use(
    http.get('*/api/images/:id', () => HttpResponse.json(image)),
    http.get('*/api/images/:id/tags', () => HttpResponse.json({ items: [] })),
    http.get('*/api/tags', () => HttpResponse.json({ items: [], page: 1, pageSize: 0, total: 0 })),
    http.get('*/api/collections', () =>
      HttpResponse.json({ items: [], page: 1, pageSize: 50, total: 0 }),
    ),
  );
});

describe('AI context panel', () => {
  it('generates only on click, with a loading state, and shows plain text', async () => {
    let calls = 0;
    server.use(
      http.get('*/api/images/:id/enrichment', notGenerated),
      http.post('*/api/images/:id/enrichment', async () => {
        calls += 1;
        await delay(100);
        return HttpResponse.json(enrichment);
      }),
    );
    renderPage();

    const button = await generateButton();
    expect(calls).toBe(0);
    await userEvent.click(button);

    expect(await screen.findByText(/Puede tardar varios segundos/)).toBeInTheDocument();
    expect(await screen.findByText('Un atardecer <b>azulado</b>.')).toBeInTheDocument();
    expect(calls).toBe(1);
  });

  it('lets someone without an account generate it', async () => {
    server.use(
      http.get('*/api/images/:id/enrichment', notGenerated),
      http.post('*/api/images/:id/enrichment', () => HttpResponse.json(enrichment)),
    );
    renderPage(false);

    await userEvent.click(await generateButton());

    expect(await screen.findByText('Tomada por un rover.')).toBeInTheDocument();
  });

  it('shows saved content without asking to generate it', async () => {
    server.use(http.get('*/api/images/:id/enrichment', () => HttpResponse.json(enrichment)));
    renderPage();

    expect(await screen.findByText('Tomada por un rover.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Generar contexto' })).not.toBeInTheDocument();
  });

  it.each([
    [503, 'AI_QUOTA_EXCEEDED', 'Se agotó la cuota de IA'],
    [503, 'AI_UNAVAILABLE', 'El servicio de IA no responde'],
    [429, 'RATE_LIMITED', 'Has llegado a tu límite diario'],
  ])('explains a %i %s and lets retry', async (status, code, message) => {
    server.use(
      http.get('*/api/images/:id/enrichment', notGenerated),
      http.post('*/api/images/:id/enrichment', () => failure(status, code, message)),
    );
    renderPage();

    await userEvent.click(await generateButton());

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeEnabled();
  });
});
