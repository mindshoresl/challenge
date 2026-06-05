import { Elysia } from "elysia";

import { authResponseModel, loginBody, registerBody, userModel } from "./model";
import { authPlugin } from "./plugin";
import { login, me, register } from "./service";

export const authModule = new Elysia({ prefix: "/api" })
  .use(authPlugin)
  .post(
    "/auth/register",
    async ({ body, jwt, set }) => {
      set.status = 201;
      return register(body, jwt);
    },
    {
      body: registerBody,
      response: {
        201: authResponseModel,
      },
    },
  )
  .post("/auth/login", ({ body, jwt }) => login(body, jwt), {
    body: loginBody,
    response: authResponseModel,
  })
  .get("/me", ({ user }) => me(user), {
    authenticated: true,
    response: userModel,
  });
