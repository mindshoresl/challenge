import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import postgres from "postgres";

import { env } from "../shared/env";

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const migrationsDir = join(root, "migrations");
const client = postgres(env.databaseUrl, {
  max: 1,
});

try {
  await client`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  const files = await migrationFiles();

  for (const file of files) {
    const [applied] = await client`
      SELECT filename
      FROM schema_migrations
      WHERE filename = ${file}
    `;

    if (applied) {
      continue;
    }

    const sql = await readFile(join(migrationsDir, file), "utf8");
    await client.begin(async (transaction) => {
      await transaction.unsafe(sql);
      await transaction`
        INSERT INTO schema_migrations (filename)
        VALUES (${file})
      `;
    });

    console.log(`applied ${file}`);
  }
} finally {
  await client.end();
}

async function migrationFiles() {
  const entries = await readdir(migrationsDir, { withFileTypes: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".sql"))
    .map((entry) => entry.name)
    .sort();
}
