import api from '@/shared/api/client';

export async function suggestTags(body: {
  title: string;
  description?: string;
  keywords?: string[];
  center?: string;
  photographer?: string;
  location?: string;
}): Promise<string[]> {
  const { data } = await api.post('/api/tags/suggest', body);
  return data.tags;
}
