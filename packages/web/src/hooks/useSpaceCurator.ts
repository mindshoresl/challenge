import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  addCollectionItem,
  addTag,
  compareImages,
  createCollection,
  enrichImage,
  listCollectionItems,
  listCollections,
  login,
  register,
  type SearchParams,
  type SpaceImage,
  searchImages,
  semanticSearch,
  suggestTags,
} from "../lib/api";
import type { CollectionInput, LoginInput, RegisterInput, SearchInput } from "../lib/schemas";
import * as m from "../paraglide/messages.js";
import { useAuthStore } from "../store/auth";

const DEFAULT_FILTERS: SearchParams = {
  q: "mars curiosity",
  page: 1,
};

export function useSpaceCurator() {
  const queryClient = useQueryClient();
  const auth = useAuthStore();
  const [filters, setFilters] = useState<SearchParams>(DEFAULT_FILTERS);
  const [selectedImages, setSelectedImages] = useState<SpaceImage[]>([]);
  const [activeCollectionId, setActiveCollectionId] = useState<string>();
  const [aiNotesByImageId, setAiNotesByImageId] = useState<Record<string, string>>({});
  const [semanticResults, setSemanticResults] = useState<SpaceImage[]>();
  const [tagSuggestionsByImageId, setTagSuggestionsByImageId] = useState<Record<string, string[]>>(
    {},
  );
  const [comparisonText, setComparisonText] = useState<string>();

  const imagesQuery = useQuery({
    queryKey: ["nasa-search", filters],
    queryFn: () => searchImages(filters),
  });

  const collectionsQuery = useQuery({
    queryKey: ["collections", auth.token],
    queryFn: () => listCollections(auth.token as string),
    enabled: Boolean(auth.token),
  });

  const collections = collectionsQuery.data ?? [];
  const currentCollectionId = activeCollectionId ?? collections[0]?.id;

  const collectionItemsQuery = useQuery({
    queryKey: ["collection-items", auth.token, currentCollectionId],
    queryFn: () => listCollectionItems(auth.token as string, currentCollectionId as string),
    enabled: Boolean(auth.token && currentCollectionId),
  });

  const authMutation = useMutation({
    mutationFn: (input: LoginInput | RegisterInput) =>
      "name" in input ? register(input) : login(input),
    onSuccess: ({ token, user }) => auth.setAuth({ token, user }),
  });

  const createCollectionMutation = useMutation({
    mutationFn: (input: CollectionInput) =>
      createCollection(auth.token as string, collectionPayload(input)),
    onSuccess: async ({ id }) => {
      setActiveCollectionId(id);
      await queryClient.invalidateQueries({ queryKey: ["collections"] });
    },
  });

  const semanticSearchMutation = useMutation({
    mutationFn: semanticSearch,
    onSuccess: setSemanticResults,
  });

  const saveImageMutation = useMutation({
    mutationFn: (image: SpaceImage) => {
      const aiDescription = aiNotesByImageId[image.id];

      return addCollectionItem(
        auth.token as string,
        currentCollectionId as string,
        aiDescription ? { image, ai_description: aiDescription } : { image },
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["collection-items"] }),
  });

  const enrichImageMutation = useMutation({
    mutationFn: (image: SpaceImage) => enrichImage(auth.token as string, image),
    onSuccess: ({ text }, image) => {
      setAiNotesByImageId((current) => ({ ...current, [image.id]: text }));
    },
  });

  const suggestTagsMutation = useMutation({
    mutationFn: (image: SpaceImage) => suggestTags(auth.token as string, image),
    onSuccess: ({ tags }, image) => {
      setTagSuggestionsByImageId((current) => ({ ...current, [image.id]: tags }));
    },
  });

  const compareImagesMutation = useMutation({
    mutationFn: () => compareImages(auth.token as string, selectedImages),
    onSuccess: ({ text }) => setComparisonText(text),
  });

  const addTagMutation = useMutation({
    mutationFn: ({ itemId, tag }: { itemId: string; tag: string }) =>
      addTag(auth.token as string, currentCollectionId as string, itemId, tag),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["collection-items"] }),
  });

  function submitSearch(input: SearchInput) {
    setSemanticResults(undefined);
    setFilters({ ...withoutEmptyFields(input), page: 1 });
  }

  function toggleImageSelection(image: SpaceImage) {
    setSelectedImages((current) => {
      const alreadySelected = current.some((item) => item.id === image.id);

      if (alreadySelected) {
        return current.filter((item) => item.id !== image.id);
      }

      return [...current, image].slice(-6);
    });

    setComparisonText(undefined);
  }

  function clearComparison() {
    setSelectedImages([]);
    setComparisonText(undefined);
  }

  return {
    auth,
    collections,
    currentCollectionId,
    images: semanticResults ?? imagesQuery.data ?? [],
    collectionItems: collectionItemsQuery.data ?? [],
    selectedImages,
    selectedImageIds: new Set(selectedImages.map((image) => image.id)),
    aiNotesByImageId,
    tagSuggestionsByImageId,
    comparisonText,
    isAuthenticated: Boolean(auth.token),
    search: {
      isLoading: imagesQuery.isLoading || semanticSearchMutation.isPending,
      isFetching: imagesQuery.isFetching || semanticSearchMutation.isPending,
      error: formatSearchError(imagesQuery.error?.message ?? semanticSearchMutation.error?.message),
      submit: submitSearch,
      semantic: async (prompt: string) => {
        await semanticSearchMutation.mutateAsync(prompt);
      },
    },
    authPanel: {
      isLoading: authMutation.isPending,
      error: formatAuthError(authMutation.error?.message),
      login: async (input: LoginInput) => {
        await authMutation.mutateAsync(input);
      },
      register: async (input: RegisterInput) => {
        await authMutation.mutateAsync(input);
      },
      logout: auth.logout,
    },
    collectionsPanel: {
      isLoading: createCollectionMutation.isPending,
      selectCollection: setActiveCollectionId,
      createCollection: async (input: CollectionInput) => {
        await createCollectionMutation.mutateAsync(input);
      },
      addTag: async (itemId: string, tag: string) => {
        await addTagMutation.mutateAsync({ itemId, tag });
      },
    },
    imageActions: {
      toggleSelection: toggleImageSelection,
      enrich: (image: SpaceImage) => enrichImageMutation.mutate(image),
      suggestTags: (image: SpaceImage) => suggestTagsMutation.mutate(image),
      saveToCollection: (image: SpaceImage) => saveImageMutation.mutate(image),
      enrichingImageId: enrichImageMutation.isPending
        ? enrichImageMutation.variables?.id
        : undefined,
      suggestingTagsImageId: suggestTagsMutation.isPending
        ? suggestTagsMutation.variables?.id
        : undefined,
      savingImageId: saveImageMutation.isPending ? saveImageMutation.variables?.id : undefined,
      error: imageActionError({
        enrich: enrichImageMutation.error?.message,
        enrichImageId: enrichImageMutation.variables?.id,
        save: saveImageMutation.error?.message,
        saveImageId: saveImageMutation.variables?.id,
        tags: suggestTagsMutation.error?.message,
        tagsImageId: suggestTagsMutation.variables?.id,
      }),
    },
    comparator: {
      isLoading: compareImagesMutation.isPending,
      error: formatActionError(compareImagesMutation.error?.message),
      compare: () => compareImagesMutation.mutate(),
      clear: clearComparison,
    },
  };
}

function withoutEmptyFields(input: SearchInput): SearchParams {
  return Object.fromEntries(
    Object.entries(input).filter(([, value]) => value !== undefined && value !== ""),
  ) as SearchParams;
}

function collectionPayload(input: CollectionInput) {
  const description = input.description?.trim();

  return description ? { name: input.name, description } : { name: input.name };
}

function formatSearchError(message?: string) {
  if (!message) {
    return undefined;
  }

  if (message.includes("429") || message.includes("OVER_RATE_LIMIT")) {
    return m.error_nasa_rate_limit();
  }

  return m.error_search_generic();
}

function formatAuthError(message?: string) {
  if (!message) {
    return undefined;
  }

  const normalized = message.toLowerCase();

  if (normalized.includes("email already registered")) {
    return m.error_email_registered();
  }

  if (normalized.includes("authentication required")) {
    return m.error_invalid_credentials();
  }

  if (normalized.includes("dados inválidos")) {
    return m.error_invalid_fields();
  }

  return m.error_auth_generic();
}

function imageActionError(input: {
  enrich: string | undefined;
  enrichImageId: string | undefined;
  save: string | undefined;
  saveImageId: string | undefined;
  tags: string | undefined;
  tagsImageId: string | undefined;
}) {
  if (input.enrich && input.enrichImageId) {
    return {
      imageId: input.enrichImageId,
      message: formatActionError(input.enrich),
    };
  }

  if (input.tags && input.tagsImageId) {
    return {
      imageId: input.tagsImageId,
      message: formatActionError(input.tags),
    };
  }

  if (input.save && input.saveImageId) {
    return {
      imageId: input.saveImageId,
      message: formatActionError(input.save),
    };
  }

  return undefined;
}

function formatActionError(message?: string) {
  if (!message) {
    return undefined;
  }

  const normalized = message.toLowerCase();

  if (normalized.includes("authentication required")) {
    return m.error_session_expired();
  }

  if (normalized.includes("too many requests")) {
    return m.error_too_many_actions();
  }

  return m.error_action_generic();
}
