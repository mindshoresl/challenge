import { Elysia } from "elysia";

import { rateLimitPlugin } from "../../shared/rateLimit";
import { searchQuery, semanticSearchBody, spaceImageListModel } from "./model";
import { searchNasa } from "./nasaClient";
import { semanticParams } from "./semantic";

export const nasaModule = new Elysia({ prefix: "/api/nasa" })
  .use(rateLimitPlugin)
  .get("/search", ({ query }) => searchNasa(query), {
    query: searchQuery,
    response: spaceImageListModel,
  })
  .post(
    "/semantic-search",
    async ({ body }) => {
      const params = await semanticParams(body.prompt);
      return searchNasa(params);
    },
    {
      body: semanticSearchBody,
      response: spaceImageListModel,
    },
  );
