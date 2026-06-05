import { t } from "elysia";

export const userModel = t.Object({
  id: t.String(),
  name: t.String(),
  email: t.String(),
  created_at: t.String(),
});

export const authResponseModel = t.Object({
  token: t.String(),
  user: userModel,
});

export const registerBody = t.Object({
  name: t.String({ minLength: 2, maxLength: 120 }),
  email: t.String({ format: "email", maxLength: 255 }),
  password: t.String({ minLength: 8, maxLength: 120 }),
});

export const loginBody = t.Object({
  email: t.String({ format: "email", maxLength: 255 }),
  password: t.String({ minLength: 8, maxLength: 120 }),
});
