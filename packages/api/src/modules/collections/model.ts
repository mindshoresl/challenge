import { t } from "elysia";

import { spaceImageModel } from "../nasa/model";

const nullableString = () => t.Optional(t.Nullable(t.String()));

export const collectionParams = t.Object({
  collectionId: t.String({ format: "uuid" }),
});

export const collectionItemParams = t.Object({
  collectionId: t.String({ format: "uuid" }),
  itemId: t.String({ format: "uuid" }),
});

export const createCollectionBody = t.Object({
  name: t.String({ minLength: 2, maxLength: 120 }),
  description: t.Optional(t.String({ maxLength: 500 })),
});

export const updateCollectionBody = t.Object({
  name: t.Optional(t.String({ minLength: 2, maxLength: 120 })),
  description: t.Optional(t.String({ maxLength: 500 })),
});

export const addItemBody = t.Object({
  image: spaceImageModel,
  ai_description: t.Optional(t.String()),
});

export const addTagBody = t.Object({
  name: t.String({ minLength: 1, maxLength: 40 }),
});

export const collectionModel = t.Object({
  id: t.String(),
  user_id: t.String(),
  name: t.String(),
  description: nullableString(),
  created_at: t.String(),
  updated_at: t.String(),
});

export const collectionItemModel = t.Object({
  id: t.String(),
  collection_id: t.String(),
  nasa_id: t.String(),
  title: t.String(),
  image_url: t.String(),
  thumbnail_url: nullableString(),
  captured_at: nullableString(),
  metadata: t.Record(t.String(), t.Any()),
  ai_description: nullableString(),
  tags: t.Array(t.String()),
  created_at: t.String(),
});

export const tagModel = t.Object({
  id: t.String(),
  name: t.String(),
});
