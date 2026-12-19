import { http, HttpResponse, delay } from 'msw';
import { describe, expect, it } from 'vitest';
import { makeStore } from '../src/app/store';
import { baseApi } from '../src/shared/api/baseApi';
import { server } from './server';

const secretApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getSecret: build.query<{ n: number }, number>({ query: (n) => `secret/${n}` }),
  }),
});

const user = { id: 'u1', email: 'ana@example.com', displayName: 'Ana' };
const authenticated = { status: 'authenticated', accessToken: 'viejo', user } as const;

function mockRefresh(counter: { calls: number }) {
  return http.post('*/api/auth/refresh', async () => {
    counter.calls++;
    await delay(30);
    return HttpResponse.json({ accessToken: 'nuevo', user });
  });
}

describe('session renewal', () => {
  it('several requests with a 401 produce a single refresh', async () => {
    const refresh = { calls: 0 };
    server.use(
      mockRefresh(refresh),
      http.get('*/api/secret/:n', ({ request, params }) =>
        request.headers.get('Authorization') === 'Bearer nuevo'
          ? HttpResponse.json({ n: Number(params.n) })
          : HttpResponse.json({ error: { code: 'UNAUTHENTICATED' } }, { status: 401 }),
      ),
    );
    const store = makeStore(authenticated);

    const results = await Promise.all(
      [1, 2, 3].map((n) => store.dispatch(secretApi.endpoints.getSecret.initiate(n))),
    );

    expect(refresh.calls).toBe(1);
    expect(results.map((result) => result.data)).toEqual([{ n: 1 }, { n: 2 }, { n: 3 }]);
    expect(store.getState().session.accessToken).toBe('nuevo');
  });

  it('repeats a request only once, even if it keeps failing', async () => {
    const refresh = { calls: 0 };
    let secretCalls = 0;
    server.use(
      mockRefresh(refresh),
      http.get('*/api/secret/:n', () => {
        secretCalls++;
        return HttpResponse.json({ error: { code: 'UNAUTHENTICATED' } }, { status: 401 });
      }),
    );
    const store = makeStore(authenticated);

    const result = await store.dispatch(secretApi.endpoints.getSecret.initiate(1));

    expect(result.error).toMatchObject({ status: 401 });
    expect(secretCalls).toBe(2);
    expect(refresh.calls).toBe(1);
  });

  it('ends the session and empties the cache when the refresh is rejected', async () => {
    server.use(
      http.post('*/api/auth/refresh', () =>
        HttpResponse.json({ error: { code: 'UNAUTHENTICATED' } }, { status: 401 }),
      ),
      http.get('*/api/secret/:n', () =>
        HttpResponse.json({ error: { code: 'UNAUTHENTICATED' } }, { status: 401 }),
      ),
    );
    const store = makeStore(authenticated);

    await store.dispatch(secretApi.endpoints.getSecret.initiate(1));

    expect(store.getState().session).toEqual({
      status: 'anonymous',
      accessToken: null,
      user: null,
    });
    expect(Object.keys(store.getState().api.queries)).toHaveLength(0);
  });

  it('keeps the session when the server is down, instead of logging out', async () => {
    server.use(
      http.post('*/api/auth/refresh', () => HttpResponse.error()),
      http.get('*/api/secret/:n', () => HttpResponse.json({}, { status: 401 })),
    );
    const store = makeStore(authenticated);

    await store.dispatch(secretApi.endpoints.getSecret.initiate(1));

    expect(store.getState().session.status).toBe('authenticated');
  });
});
