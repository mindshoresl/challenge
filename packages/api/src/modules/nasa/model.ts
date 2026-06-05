import { t } from "elysia";

const nullableString = () => t.Optional(t.Nullable(t.String()));

export const searchQuery = t.Object({
  q: t.Optional(t.String({ maxLength: 120 })),
  date_from: t.Optional(t.String({ maxLength: 10 })),
  date_to: t.Optional(t.String({ maxLength: 10 })),
  rover: t.Optional(t.String({ maxLength: 40 })),
  camera: t.Optional(t.String({ maxLength: 40 })),
  mission: t.Optional(t.String({ maxLength: 60 })),
  page: t.Optional(t.Numeric({ minimum: 1 })),
});

export const semanticSearchBody = t.Object({
  prompt: t.String({ minLength: 3, maxLength: 240 }),
});

export const spaceImageModel = t.Object({
  id: t.String(),
  nasa_id: t.String(),
  title: t.String(),
  description: nullableString(),
  image_url: t.String(),
  thumbnail_url: nullableString(),
  captured_at: nullableString(),
  mission: nullableString(),
  rover: nullableString(),
  camera: nullableString(),
  source: t.String(),
  metadata: t.Record(t.String(), t.Any()),
});

export const spaceImageListModel = t.Array(spaceImageModel);
