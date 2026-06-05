import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "../shared/env";
import * as schema from "./schema";

const sql = postgres(env.databaseUrl, {
  max: 10,
});

export const db = drizzle(sql, { schema });
