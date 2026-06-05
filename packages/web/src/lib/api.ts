import { treaty } from "@elysia/eden";
import type { App } from "@mindshore/api/app";
import type {
  AuthResponse,
  Collection,
  CollectionItem,
  SearchParams,
  SpaceImage,
  Tag,
  User,
} from "@mindshore/api/types";

const API_ORIGIN = (import.meta.env.VITE_API_URL ?? "http://localhost:8080").replace(/\/api$/, "");

const client = treaty<App>(API_ORIGIN, {
  parseDate: false,
});

type EdenResponse<T> = {
  data: T | null;
  error: unknown;
};

export type { AuthResponse, Collection, CollectionItem, SearchParams, SpaceImage, Tag, User };

export async function register(input: { name: string; email: string; password: string }) {
  return unwrap<AuthResponse>(client.api.auth.register.post(input));
}

export async function login(input: { email: string; password: string }) {
  return unwrap<AuthResponse>(client.api.auth.login.post(input));
}

export async function searchImages(params: SearchParams) {
  return unwrap<SpaceImage[]>(
    client.api.nasa.search.get({
      query: cleanQuery(params),
    }),
  );
}

export async function semanticSearch(prompt: string) {
  return unwrap<SpaceImage[]>(client.api.nasa["semantic-search"].post({ prompt }));
}

export async function enrichImage(token: string, image: SpaceImage) {
  return unwrap<{ text: string }>(
    client.api.ai.enrich.post(
      {
        image,
      },
      auth(token),
    ),
  );
}

export async function compareImages(token: string, images: SpaceImage[]) {
  return unwrap<{ text: string }>(
    client.api.ai.compare.post(
      {
        images,
      },
      auth(token),
    ),
  );
}

export async function suggestTags(token: string, image: SpaceImage) {
  return unwrap<{ tags: string[] }>(
    client.api.ai.tags.post(
      {
        image,
      },
      auth(token),
    ),
  );
}

export async function listCollections(token: string) {
  return unwrap<Collection[]>(client.api.collections.get(auth(token)));
}

export async function createCollection(
  token: string,
  input: { name: string; description?: string },
) {
  return unwrap<Collection>(client.api.collections.post(input, auth(token)));
}

export async function listCollectionItems(token: string, collectionId: string) {
  return unwrap<CollectionItem[]>(client.api.collections({ collectionId }).items.get(auth(token)));
}

export async function addCollectionItem(
  token: string,
  collectionId: string,
  input: { image: SpaceImage; ai_description?: string },
) {
  return unwrap<CollectionItem>(
    client.api.collections({ collectionId }).items.post(input, auth(token)),
  );
}

export async function addTag(token: string, collectionId: string, itemId: string, name: string) {
  return unwrap<Tag>(
    client.api.collections({ collectionId }).items({ itemId }).tags.post({ name }, auth(token)),
  );
}

function auth(token: string) {
  return {
    headers: {
      authorization: `Bearer ${token}`,
    },
  };
}

function cleanQuery(params: SearchParams) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );
}

async function unwrap<T>(request: Promise<EdenResponse<T>>): Promise<T> {
  const { data, error } = await request;

  if (error) {
    throw new Error(errorMessage(error));
  }

  return data as T;
}

function errorMessage(error: unknown) {
  if (typeof error === "object" && error && "value" in error) {
    const value = (error as { value?: unknown }).value;

    if (typeof value === "object" && value && "error" in value) {
      const message = (value as { error?: unknown }).error;
      return typeof message === "string" ? message : "Erro inesperado na API";
    }
  }

  return "Erro inesperado na API";
}
