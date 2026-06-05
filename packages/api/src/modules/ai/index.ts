import { Elysia } from "elysia";

import { rateLimitPlugin } from "../../shared/rateLimit";
import { authPlugin } from "../auth/plugin";
import { compareBody, enrichBody, tagsResponse, textResponse } from "./model";
import { compareImages, enrichImage, suggestTags } from "./service";

export const aiModule = new Elysia({ prefix: "/api/ai" })
  .use(authPlugin)
  .use(rateLimitPlugin)
  .post("/enrich", async ({ body }) => ({ text: await enrichImage(body.image) }), {
    authenticated: true,
    body: enrichBody,
    response: textResponse,
  })
  .post("/compare", async ({ body }) => ({ text: await compareImages(body.images) }), {
    authenticated: true,
    body: compareBody,
    response: textResponse,
  })
  .post("/tags", async ({ body }) => ({ tags: await suggestTags(body.image) }), {
    authenticated: true,
    body: enrichBody,
    response: tagsResponse,
  });
