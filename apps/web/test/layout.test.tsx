import { act, render, screen } from '@testing-library/react';
import { delay, http } from 'msw';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Layout } from '../src/app/Layout';
import { makeStore } from '../src/app/store';
import { server } from './server';

const NOTICE = /el servidor está iniciando/i;
const user = { id: 'u1', email: 'ana@example.com', displayName: 'Ana' };

const signedIn = { status: 'authenticated', accessToken: 'token', user } as const;
const visitor = { status: 'anonymous', accessToken: null, user: null } as const;

async function openWithSleepingServer(path: string, session: typeof signedIn | typeof visitor) {
  server.use(http.get('*/api/health', () => delay('infinite')));
  const router = createMemoryRouter(
    [{ Component: Layout, children: [{ path: '*', element: <p>Página</p> }] }],
    { initialEntries: [path] },
  );
  render(
    <Provider store={makeStore(session)}>
      <RouterProvider router={router} />
    </Provider>,
  );
  await act(() => vi.advanceTimersByTimeAsync(5_000));
}

describe('server notice in the layout', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('warns someone signed in who is using the application', async () => {
    await openWithSleepingServer('/explorar', signedIn);

    expect(screen.getByText(NOTICE)).toBeInTheDocument();
  });

  it('never shows on the home', async () => {
    await openWithSleepingServer('/', signedIn);

    expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
  });

  it('says nothing to a visitor', async () => {
    await openWithSleepingServer('/explorar', visitor);

    expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
  });
});
