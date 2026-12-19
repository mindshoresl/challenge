import {
  type LoginRequest,
  type RegisterRequest,
  type SessionResponse,
  sessionResponseSchema,
} from '@orbita/contracts';
import { baseApi } from '../../shared/api/baseApi';
import { sessionStarted } from '../../shared/session/sessionSlice';

type StartedArgs = {
  dispatch: (action: ReturnType<typeof sessionStarted>) => unknown;
  queryFulfilled: Promise<{ data: SessionResponse }>;
};

/** Every call that opens a session stores it in the same way. */
async function storeSession(_arg: unknown, { dispatch, queryFulfilled }: StartedArgs) {
  try {
    const { data } = await queryFulfilled;
    dispatch(sessionStarted(data));
  } catch {
    // The form shows the error through the mutation itself.
  }
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    register: build.mutation<SessionResponse, RegisterRequest>({
      query: (body) => ({ url: 'auth/register', method: 'POST', body }),
      transformResponse: (response) => sessionResponseSchema.parse(response),
      onQueryStarted: storeSession,
    }),
    login: build.mutation<SessionResponse, LoginRequest>({
      query: (body) => ({ url: 'auth/login', method: 'POST', body }),
      transformResponse: (response) => sessionResponseSchema.parse(response),
      onQueryStarted: storeSession,
    }),
    logout: build.mutation<void, void>({
      query: () => ({ url: 'auth/logout', method: 'POST' }),
    }),
  }),
});

export const { useRegisterMutation, useLoginMutation, useLogoutMutation } = authApi;
