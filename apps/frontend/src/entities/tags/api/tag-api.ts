import api from '@/shared/api/client';
import { AxiosError } from 'axios';

export async function suggestTags(body: {
  title: string;
  description?: string;
  keywords?: string[];
  center?: string;
  photographer?: string;
  location?: string;
}): Promise<string[]> {
  try {
    const { data } = await api.post('/api/tags/suggest', body);
    return data.tags;
  } catch (err) {
    if (err instanceof AxiosError) {
      const res = err.response?.data as { error?: string } | undefined;
      throw new Error(res?.error || 'Error al sugerir tags');
    }
    throw err;
  }
}
