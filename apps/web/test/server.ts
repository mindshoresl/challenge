import { setupServer } from 'msw/node';

/** Each test declares the responses it needs with `server.use`. */
export const server = setupServer();
