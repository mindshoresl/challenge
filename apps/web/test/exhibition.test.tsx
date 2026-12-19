import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { makeStore } from '../src/app/store';
import ExhibitionEditorPage from '../src/pages/ExhibitionEditorPage';
import { PublicExhibitionView } from '../src/features/exhibition';
import { ToastProvider } from '../src/shared/ui/Toast';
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
  thumbUrl: `https://images-assets.nasa.gov/${index}~thumb.jpg`,
  mediumUrl: `https://images-assets.nasa.gov/${index}~medium.jpg`,
  originalUrl: `https://images-assets.nasa.gov/${index}~orig.jpg`,
  credit: 'NASA',
  keywords: [],
});

const collection = (count: number) => ({
  id: 'c1',
  name: 'Marte',
  description: '',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  imageCount: count,
  items: Array.from({ length: count }, (_, index) => ({
    image: image(index + 1),
    note: '',
    position: index,
    addedAt: '2026-01-01T00:00:00.000Z',
  })),
});

const notFound = () => new HttpResponse(null, { status: 404 });

function renderIn(page: ReactNode, path = '/', pattern = '/') {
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

function openEditor(count = 3) {
  server.use(
    http.get('*/api/collections/c1', () => HttpResponse.json(collection(count))),
    http.get('*/api/collections/c1/exhibition', notFound),
  );
  renderIn(<ExhibitionEditorPage />, '/c1', '/:id');
}

describe('exhibition editor', () => {
  it('publishes texts written by hand, in the chosen order', async () => {
    let sent: unknown;
    server.use(
      http.post('*/api/collections/c1/exhibition', async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({
          ...(sent as object),
          slug: 'viaje-abc',
          publishedAt: '2026-01-01T00:00:00.000Z',
        });
      }),
    );
    openEditor();

    await userEvent.type(await screen.findByLabelText('Título'), 'Viaje');
    await userEvent.type(screen.getByLabelText('Introducción'), 'Un recorrido');
    for (const index of [1, 2, 3]) {
      await userEvent.type(screen.getByLabelText(`Texto de «Imagen ${index}»`), `Texto ${index}`);
    }
    await userEvent.click(screen.getByRole('button', { name: 'Subir «Imagen 3»' }));
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }));

    expect(await screen.findByText('Exhibición publicada')).toBeInTheDocument();
    expect(sent).toEqual({
      title: 'Viaje',
      introduction: 'Un recorrido',
      aiAssisted: false,
      items: [
        { imageId: 'img-1', text: 'Texto 1' },
        { imageId: 'img-3', text: 'Texto 3' },
        { imageId: 'img-2', text: 'Texto 2' },
      ],
    });
  });

  it('fills the form with the proposal of the AI, which can be edited', async () => {
    server.use(
      http.post('*/api/collections/c1/exhibition/draft', () =>
        HttpResponse.json({
          title: 'Propuesta',
          introduction: 'Intro',
          items: [2, 1, 3].map((index) => ({ imageId: `img-${index}`, text: `IA ${index}` })),
        }),
      ),
    );
    openEditor();

    await userEvent.click(await screen.findByRole('button', { name: 'Proponer con IA' }));

    expect(await screen.findByDisplayValue('Propuesta')).toBeInTheDocument();
    expect(screen.getByLabelText('Texto de «Imagen 2»')).toHaveValue('IA 2');
    await userEvent.click(screen.getByRole('button', { name: 'Vista previa' }));
    expect(screen.getAllByText('Texto preparado con ayuda de IA')).toHaveLength(3);
  });

  it('marks the missing texts without sending anything', async () => {
    openEditor();

    await userEvent.click(await screen.findByRole('button', { name: 'Publicar' }));

    expect(screen.getByText('Escribe un título')).toBeInTheDocument();
    expect(screen.getAllByText('Escribe un texto para esta imagen')).toHaveLength(3);
  });

  it('explains how many images are needed', async () => {
    openEditor(2);

    expect(await screen.findByText(/lleva entre 3 y 12 imágenes/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Publicar' })).not.toBeInTheDocument();
  });
});

describe('public exhibition', () => {
  const route = '*/api/exhibitions/viaje-abc';
  const page = {
    title: 'Viaje a Marte',
    introduction: 'Un recorrido',
    aiAssisted: false,
    publishedAt: '2026-01-01T00:00:00.000Z',
    items: [1, 2, 3].map((index) => ({ text: `Escena ${index}`, image: image(index) })),
  };
  const open = () => renderIn(<PublicExhibitionView slug="viaje-abc" />);

  it('shows loading and then the tour with its credits', async () => {
    server.use(
      http.get(route, async () => {
        await delay(50);
        return HttpResponse.json(page);
      }),
    );

    open();

    expect(screen.getByText('Cargando')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Viaje a Marte' })).toBeInTheDocument();
    expect(screen.getAllByText('Crédito: NASA')).toHaveLength(3);
    expect(screen.getByText('1 de 4')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(screen.getByText('2 de 4')).toBeInTheDocument();
    await userEvent.keyboard('{End}');
  });

  it('offers the way home and back to the cover', async () => {
    server.use(http.get(route, () => HttpResponse.json(page)));

    open();

    expect(await screen.findByRole('link', { name: 'Ir al inicio' })).toHaveAttribute('href', '/');
    for (let step = 0; step < 3; step++) {
      await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    }
    await userEvent.click(screen.getByRole('button', { name: 'Volver al principio' }));
    expect(screen.getByText('1 de 4')).toBeInTheDocument();
  });

  it('says when the address was withdrawn', async () => {
    server.use(http.get(route, notFound));

    open();

    expect(await screen.findByText('Esta exhibición no está disponible')).toBeInTheDocument();
  });

  it('lets try again after an error', async () => {
    server.use(http.get(route, () => new HttpResponse(null, { status: 500 })));

    open();

    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
});
