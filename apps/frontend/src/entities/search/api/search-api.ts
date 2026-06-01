import api from '@/shared/api/client';
import { AxiosError } from 'axios';
import type { SearchResponse, SearchFilters } from '../types';

export async function searchNasa(
  q: string,
  filters?: SearchFilters,
  semantic?: boolean,
): Promise<SearchResponse> {
  try {
    const query = new URLSearchParams();
    const terms = [q, filters?.rover, filters?.camera, filters?.mission].filter(Boolean).join(' ');
    if (terms) query.set('q', terms);
    if (filters?.mediaType) query.set('media_type', filters.mediaType);
    if (filters?.yearStart) query.set('year_start', filters.yearStart);
    if (filters?.yearEnd) query.set('year_end', filters.yearEnd);
    if (semantic) query.set('semantic', '1');
    const { data } = await api.get(`/api/search?${query.toString()}`);
    return data;
  } catch (err) {
    if (err instanceof AxiosError) {
      const body = err.response?.data as { error?: string } | undefined;
      throw new Error(body?.error || 'Error en la búsqueda');
    }
    throw err;
  }
}
