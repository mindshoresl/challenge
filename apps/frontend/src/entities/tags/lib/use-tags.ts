import { useState, useCallback } from 'react';
import { suggestTags } from '../api/tag-api';
import type { SearchItem } from '@/entities/search/types';

type SuggestStatus = 'idle' | 'loading' | 'success' | 'error';

export function useTags(initialTags: string[]) {
  const [suggested, setSuggested] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>(initialTags);
  const [status, setStatus] = useState<SuggestStatus>('idle');

  const isDirty =
    selected.length !== initialTags.length || selected.some((t, i) => t !== initialTags[i]);

  const suggest = useCallback(async (item: SearchItem) => {
    setStatus('loading');
    setSuggested([]);
    try {
      const tags = await suggestTags({
        title: item.title,
        description: item.description,
        keywords: item.keywords,
        center: item.center,
        photographer: item.photographer,
        location: item.location,
      });
      setSuggested(tags);
      setStatus(tags.length > 0 ? 'success' : 'error');
    } catch {
      setStatus('error');
    }
  }, []);

  const toggleTag = useCallback((tag: string) => {
    setSelected((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }, []);

  const reset = useCallback(() => {
    setSuggested([]);
    setSelected(initialTags);
    setStatus('idle');
  }, [initialTags]);

  return { suggested, selected, status, isDirty, suggest, toggleTag, reset };
}
