import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { makeStore } from '../src/app/store';
import { ImageTags } from '../src/features/tags';
import { ToastProvider } from '../src/shared/ui/Toast';
import { server } from './server';

const user = { id: 'u1', email: 'ana@example.com', displayName: 'Ana' };

interface Saved {
  name: string;
  origin: string;
}

let saved: Saved[];

const asTags = () => saved.map((tag) => ({ ...tag, id: tag.name }));

function renderTags() {
  render(
    <Provider store={makeStore({ status: 'authenticated', accessToken: 'token', user })}>
      <ToastProvider>
        <MemoryRouter>
          <ImageTags imageId="img-1" />
        </MemoryRouter>
      </ToastProvider>
    </Provider>,
  );
}

const askForSuggestions = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'Sugerir tags con IA' }));

const removeButton = (name: string) => screen.findByRole('button', { name: `Quitar ${name}` });

beforeEach(() => {
  saved = [];
  server.use(
    http.get('*/api/tags', () => HttpResponse.json({ items: [], page: 1, pageSize: 0, total: 0 })),
    http.get('*/api/images/:id/tags', () => HttpResponse.json({ items: asTags() })),
    http.put('*/api/images/:id/tags', async ({ request }) => {
      saved = ((await request.json()) as { tags: Saved[] }).tags;
      return HttpResponse.json({ items: asTags() });
    }),
  );
});

describe('tag suggestions', () => {
  beforeEach(() => {
    server.use(
      http.post('*/api/images/:id/tags/suggestions', () =>
        HttpResponse.json({ items: ['Roca', 'Polvo', 'Cielo'] }),
      ),
    );
  });

  it('saves nothing until one is accepted, and lets discard', async () => {
    renderTags();
    await askForSuggestions();

    await userEvent.click(await screen.findByRole('button', { name: 'Descartar Polvo' }));
    expect(screen.queryByRole('button', { name: 'Aceptar Polvo' })).not.toBeInTheDocument();
    expect(saved).toEqual([]);

    await userEvent.click(screen.getByRole('button', { name: 'Aceptar Roca' }));

    expect(await removeButton('Roca')).toBeInTheDocument();
    await waitFor(() => expect(saved).toEqual([{ name: 'Roca', origin: 'AI' }]));
    expect(screen.queryByRole('button', { name: 'Aceptar Roca' })).not.toBeInTheDocument();
  });

  it('accepts all of them at once', async () => {
    renderTags();
    await askForSuggestions();
    await userEvent.click(await screen.findByRole('button', { name: 'Aceptar todos' }));

    await waitFor(() => expect(saved.map((tag) => tag.name)).toEqual(['Roca', 'Polvo', 'Cielo']));
    expect(await screen.findByText('No quedan sugerencias.')).toBeInTheDocument();
  });
});

describe('manual tags', () => {
  it('keeps working with the keyboard when the AI fails', async () => {
    server.use(
      http.post('*/api/images/:id/tags/suggestions', () =>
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
    renderTags();
    await askForSuggestions();
    expect(await screen.findByText('El servicio de IA no responde')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Nuevo tag'), 'Cráter{Enter}');

    expect(await removeButton('Cráter')).toBeInTheDocument();
    await waitFor(() => expect(saved).toEqual([{ name: 'Cráter', origin: 'MANUAL' }]));
  });

  it('says why a repeated tag is not added', async () => {
    saved = [{ name: 'Satélite', origin: 'MANUAL' }];
    renderTags();
    await removeButton('Satélite');

    await userEvent.type(screen.getByLabelText('Nuevo tag'), 'satelite{Enter}');

    expect(screen.getByRole('status')).toHaveTextContent('Esta imagen ya tiene el tag «Satélite»');
    expect(saved).toHaveLength(1);
  });
});
