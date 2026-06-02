import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

type GetAccessToken = () => string | null;
type OnRefresh = () => Promise<string | null>;

let _getAccessToken: GetAccessToken = () => null;
let _onRefresh: OnRefresh = async () => null;

export function setupAuthCallbacks(config: {
  getAccessToken: GetAccessToken;
  onRefresh: OnRefresh;
}) {
  _getAccessToken = config.getAccessToken;
  _onRefresh = config.onRefresh;
}

api.interceptors.request.use((config) => {
  const token = _getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function resolveQueue(token: string) {
  failedQueue.forEach(({ resolve }) => resolve(token));
  failedQueue = [];
}

function rejectQueue(err: unknown) {
  failedQueue.forEach(({ reject }) => reject(err));
  failedQueue = [];
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status !== 401 || originalRequest._retry) {
      if (import.meta.env.DEV) {
        console.error('[API Error]', error.message);
      }
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers!.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      });
    }

    isRefreshing = true;

    try {
      const newToken = await _onRefresh();

      if (!newToken) {
        rejectQueue(error);
        return Promise.reject(error);
      }

      resolveQueue(newToken);
      originalRequest.headers!.Authorization = `Bearer ${newToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      rejectQueue(refreshError);
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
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
