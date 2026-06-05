import { bearer } from "@elysia/bearer";
import { jwt } from "@elysia/jwt";
import { Elysia, t } from "elysia";

import { env } from "../../shared/env";
import type { CurrentUser } from "./service";

const tokenPayload = t.Object({
  sub: t.String(),
  email: t.String(),
});

export const authPlugin = new Elysia({ name: "auth" })
  .use(bearer())
  .use(
    jwt({
      name: "jwt",
      secret: env.jwtSecret,
      exp: `${env.jwtTtlHours}h`,
      schema: tokenPayload,
    }),
  )
  .macro({
    authenticated: {
      async resolve({ bearer, jwt, status }) {
        if (!bearer) {
          return status(401, { error: "authentication required" });
        }

        const payload = await jwt.verify(bearer);

        if (!payload) {
          return status(401, { error: "authentication required" });
        }

        return {
          user: {
            id: payload.sub,
            email: payload.email,
          } satisfies CurrentUser,
        };
      },
    },
  });
