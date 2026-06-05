import { app } from "./app";
import { env } from "./shared/env";

app.listen({
  hostname: env.host,
  port: env.port,
});

console.log(`API running at http://${env.host}:${env.port}`);
