import { rateLimit } from "elysia-rate-limit";

import { env } from "./env";

export const rateLimitPlugin = rateLimit({
  duration: Math.ceil((env.rateLimitBurst / env.rateLimitPerSecond) * 1000),
  errorResponse: Response.json({ error: "too many requests" }, { status: 429 }),
  generator: (request) => clientKey(request),
  max: env.rateLimitBurst,
  scoping: "scoped",
});

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");

  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? forwarded;
  }

  return request.headers.get("x-real-ip") ?? new URL(request.url).host;
}
