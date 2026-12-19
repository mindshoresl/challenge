import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { makeStore } from '../src/app/store';
import CollectionPage from '../src/pages/CollectionPage';
import { ToastProvider } from '../src/shared/ui/Toast';
import { server } from './server';

const user = { id: 'u1', email: 'ana@example.com', displayName: 'Ana' };

const image = (id: string, title: string, takenAt: string) => ({
  id,
  source: 'LIBRARY',
  sourceId: id,
  title,
  description: null,
  takenAt,
  mission: null,
  rover: null,
  camera: null,
  sol: null,
  thumbUrl: `https://images-assets.nasa.gov/${id}.jpg`,
  mediumUrl: `https://images-assets.nasa.gov/${id}.jpg`,
  originalUrl: `https://images-assets.nasa.gov/${id}.jpg`,
  credit: null,
  keywords: [],
});

const group = (period: string, emptyBefore: number, items: unknown[]) => ({
  period,
  count: items.length,
  emptyBefore,
  items,
});

const moon = image('a', 'Luna', '1969-07-20T00:00:00.000Z');
const mars = image('b', 'Marte', '2023-01-01T00:00:00.000Z');

const byYear = {
  groupBy: 'year',
  imageCount: 2,
  groups: [group('1969', 0, [moon]), group('2023', 53, [mars])],
};

function renderTimeline(respond: (groupBy: string | null) => object) {
  server.use(
    http.get('*/api/tags', () => HttpResponse.json({ items: [], page: 1, pageSize: 1, total: 0 })),
    http.get('*/api/collections/c1', () =>
      HttpResponse.json({
        id: 'c1',
        name: 'Historia',
        description: '',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        imageCount: 0,
        items: [],
      }),
    ),
    http.get('*/api/collections/c1/timeline', ({ request }) =>
      HttpResponse.json(respond(new URL(request.url).searchParams.get('groupBy'))),
    ),
  );

  render(
    <Provider store={makeStore({ status: 'authenticated', accessToken: 'token', user })}>
      <ToastProvider>
        <MemoryRouter initialEntries={['/colecciones/c1?view=timeline']}>
          <Routes>
            <Route path="/colecciones/:id" element={<CollectionPage />} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </Provider>,
  );
}

const link = (name: RegExp) => screen.findByRole('link', { name });

describe('collection timeline', () => {
  it('shows the periods, the long gaps and changes the scale', async () => {
    renderTimeline((groupBy) =>
      groupBy === 'month'
        ? { groupBy, imageCount: 1, groups: [group('1969-07', 0, [moon])] }
        : byYear,
    );

    expect(await screen.findByText('53 años sin imágenes')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Año' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '1969 (1)' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Mes' }));

    expect(await screen.findByRole('heading', { name: 'julio de 1969' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mes' })).toHaveFocus();
  });

  it('moves between images with the keyboard and jumps to a period', async () => {
    renderTimeline(() => byYear);
    const first = await link(/Luna/);
    const second = await link(/Marte/);

    first.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(second).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(first).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(second).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(first).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: '2023 (1)' }));
    expect(second).toHaveFocus();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '2023 (1)' })).toHaveAttribute('aria-current'),
    );
  });

  it('invites to explore when the collection is empty', async () => {
    renderTimeline(() => ({ groupBy: 'day', imageCount: 0, groups: [] }));

    expect(await screen.findByText('Esta colección está vacía')).toBeInTheDocument();
  });
});
