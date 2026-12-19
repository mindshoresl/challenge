import { type ImageTag, MAX_TAGS_PER_IMAGE, type TagOrigin, tagSlug } from '@orbita/contracts';
import { useState } from 'react';
import { readApiProblem } from '../../../shared/api/apiProblem';
import { useToast } from '../../../shared/ui/Toast';
import {
  useGetImageTagsQuery,
  useGetTagsQuery,
  useSetImageTagsMutation,
  useSuggestTagsMutation,
} from '../api';

/** The tags of one image and the suggestions of the AI for it. */
export function useImageTags(imageId: string) {
  const query = useGetImageTagsQuery(imageId);
  const all = useGetTagsQuery();
  const [save] = useSetImageTagsMutation();
  const [suggest, suggestion] = useSuggestTagsMutation();
  const [dismissed, setDismissed] = useState<string[]>([]);
  const toast = useToast();

  const tags = query.currentData?.items;
  const used = new Set(tags?.map((tag) => tagSlug(tag.name)));
  const pending = (suggestion.data?.items ?? []).filter(
    (name) => !used.has(tagSlug(name)) && !dismissed.includes(name),
  );

  async function replace(next: Pick<ImageTag, 'name' | 'origin'>[]) {
    try {
      await save({ imageId, tags: next.map(({ name, origin }) => ({ name, origin })) }).unwrap();
    } catch (error) {
      toast(readApiProblem(error).message);
    }
  }

  function add(names: string[], origin: TagOrigin) {
    if (!tags) return;

    const seen = new Set(used);
    const added = names.filter((name) => {
      const slug = tagSlug(name);
      if (seen.has(slug)) return false;
      seen.add(slug);
      return true;
    });
    if (added.length === 0) return;

    const next = [...tags, ...added.map((name) => ({ name, origin }))];
    void replace(next.slice(0, MAX_TAGS_PER_IMAGE));
  }

  return {
    tags,
    isError: query.isError,
    errorMessage: query.error ? readApiProblem(query.error).message : undefined,
    retry: () => void query.refetch(),
    options: (all.currentData?.items ?? [])
      .map((tag) => tag.name)
      .filter((name) => !used.has(tagSlug(name))),
    add: (name: string) => {
      // Said out loud: otherwise the text just disappears and nothing seems to happen.
      const repeated = tags?.find((tag) => tagSlug(tag.name) === tagSlug(name));
      if (repeated) toast(`Esta imagen ya tiene el tag «${repeated.name}»`);
      else add([name], 'MANUAL');
    },
    remove: (name: string) => {
      if (tags) void replace(tags.filter((tag) => tag.name !== name));
    },
    suggestions: suggestion.data ? pending : undefined,
    isSuggesting: suggestion.isLoading,
    suggestionError: suggestion.error ? readApiProblem(suggestion.error).message : undefined,
    requestSuggestions: () => {
      setDismissed([]);
      void suggest(imageId);
    },
    accept: (names: string[]) => add(names, 'AI'),
    dismiss: (name: string) => setDismissed((current) => [...current, name]),
  };
}
