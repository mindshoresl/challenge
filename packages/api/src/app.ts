import { cors } from "@elysia/cors";
import { node } from "@elysia/node";
import { Elysia } from "elysia";

import { aiModule } from "./modules/ai";
import { authModule } from "./modules/auth";
import { collectionsModule } from "./modules/collections";
import { nasaModule } from "./modules/nasa";
import { env } from "./shared/env";
import { errorResponse, shouldReportError } from "./shared/errors";

export const app = new Elysia({ adapter: node(), normalize: "typebox" })
  .use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    }),
  )
  .onError(({ code, error, request, status }) => {
    if (shouldReportError(error, code)) {
      reportError(request, error);
    }

    const response = errorResponse(error, code);
    return status(response.status, response.body);
  })
  .get("/api/health", () => ({
    status: "ok",
  }))
  .use(authModule)
  .use(nasaModule)
  .use(aiModule)
  .use(collectionsModule);

export type App = typeof app;

function reportError(request: Request, error: unknown) {
  const path = new URL(request.url).pathname;
  console.error("[api] unhandled error", {
    method: request.method,
    path,
    error: errorName(error),
    cause: errorCauseCode(error),
  });
}

function errorName(error: unknown) {
  return error instanceof Error ? error.name : typeof error;
}

function errorCauseCode(error: unknown) {
  if (!(error instanceof Error) || !("cause" in error)) {
    return undefined;
  }

  const cause = error.cause;

  if (typeof cause === "object" && cause && "code" in cause) {
    return cause.code;
  }

  return undefined;
}
