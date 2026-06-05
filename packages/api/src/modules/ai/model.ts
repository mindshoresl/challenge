import { t } from "elysia";

import { spaceImageModel } from "../nasa/model";

export const enrichBody = t.Object({
  image: spaceImageModel,
});

export const compareBody = t.Object({
  images: t.Array(spaceImageModel, { minItems: 2, maxItems: 6 }),
});

export const textResponse = t.Object({
  text: t.String(),
});

export const tagsResponse = t.Object({
  tags: t.Array(t.String()),
});
