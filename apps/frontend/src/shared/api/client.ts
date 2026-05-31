import axios, { AxiosError } from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (import.meta.env.DEV) {
      console.error('[API Error]', error.message);
    }
    return Promise.reject(error);
  },
);

type ApiResult<T> =
  | { data: T; error: null }
  | { data: null; error: { status: number; message: string } };

export async function apiClient<T>(
  path: string,
  options?: Parameters<typeof api.request>[0],
): Promise<ApiResult<T>> {
  try {
    const response = await api.request<T>({ url: path, ...options });
    return { data: response.data, error: null };
  } catch (err) {
    const axiosError = err as AxiosError<{ message?: string }>;
    return {
      data: null,
      error: {
        status: axiosError.response?.status ?? 0,
        message: axiosError.response?.data?.message ?? axiosError.message ?? 'Unknown error',
      },
    };
  }
}

export default api;
