import { act, render, screen } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeStore } from '../src/app/store';
import { ServerStatusNotice } from '../src/features/system';
import { server } from './server';

const HEALTH = '*/api/health';
const NOTICE = /el servidor está iniciando/i;

function renderNotice() {
  render(
    <Provider store={makeStore()}>
      <ServerStatusNotice />
    </Provider>,
  );
}

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

describe('ServerStatusNotice', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('warns that the server is starting after 4 seconds without an answer', async () => {
    server.use(http.get(HEALTH, () => delay('infinite')));
    renderNotice();

    expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
    await advance(4_000);

    expect(screen.getByText(NOTICE)).toBeInTheDocument();
  });

  it('stays silent when the server answers', async () => {
    server.use(http.get(HEALTH, () => HttpResponse.json({ status: 'ok' })));
    renderNotice();

    await advance(5_000);

    expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
  });

  it('offers a retry after 90 seconds', async () => {
    server.use(http.get(HEALTH, () => HttpResponse.error()));
    renderNotice();

    await advance(90_000);

    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
});
