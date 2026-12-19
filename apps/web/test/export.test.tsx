import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { makeStore } from '../src/app/store';
import { ExportButton } from '../src/features/export';
import { server } from './server';

const user = { id: 'u1', email: 'ana@example.com', displayName: 'Ana' };

afterEach(() => vi.restoreAllMocks());

async function openDialog(imageCount = 3) {
  render(
    <Provider store={makeStore({ status: 'authenticated', accessToken: 'token', user })}>
      <ExportButton collectionId="c1" imageCount={imageCount} />
    </Provider>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Exportar PDF' }));
}

const submit = () => userEvent.click(screen.getByRole('button', { name: 'Descargar PDF' }));

const route = '*/api/collections/c1/export.pdf';

describe('PDF export', () => {
  it('sends the options with the session and saves the file', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:pdf');
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    let sent: Request | undefined;
    server.use(
      http.get(route, ({ request }) => {
        sent = request;
        return new HttpResponse('%PDF-1.7', {
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename="marte.pdf"',
          },
        });
      }),
    );

    await openDialog();
    await userEvent.click(screen.getByLabelText('Incluir mis notas'));
    await submit();

    expect(await screen.findByText('Listo: la descarga empezó.')).toBeInTheDocument();
    expect(click).toHaveBeenCalledOnce();
    expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe('marte.pdf');
    expect(new URL(sent!.url).searchParams.get('includeNotes')).toBe('true');
    expect(new URL(sent!.url).searchParams.get('includeAi')).toBe('true');
    expect(sent!.headers.get('Authorization')).toBe('Bearer token');
  });

  it('can be cancelled while it is being generated', async () => {
    server.use(http.get(route, () => delay('infinite')));

    await openDialog();
    await submit();
    await userEvent.click(await screen.findByRole('button', { name: 'Cancelar' }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Descargar PDF' })).toBeEnabled(),
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows the message of the server and lets try again', async () => {
    server.use(
      http.get(route, () =>
        HttpResponse.json(
          {
            error: {
              code: 'RATE_LIMITED',
              message: 'Inténtalo más tarde',
              details: [],
              requestId: 'r1',
            },
          },
          { status: 429 },
        ),
      ),
    );

    await openDialog();
    await submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Inténtalo más tarde');
    expect(screen.getByRole('button', { name: 'Descargar PDF' })).toBeEnabled();
  });

  it('says when only the first images are included', async () => {
    await openDialog(45);
    expect(screen.getByText(/las primeras 30 de 45 imágenes/)).toBeInTheDocument();
  });

  it('disables the download of an empty collection', async () => {
    await openDialog(0);
    expect(screen.getByRole('button', { name: 'Descargar PDF' })).toBeDisabled();
  });
});
