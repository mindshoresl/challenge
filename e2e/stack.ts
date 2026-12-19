import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

/** Runs a `docker compose` command on the end to end stack. */
export function compose(command: string): void {
  execSync(
    `docker compose -p orbita-e2e -f docker-compose.yml -f e2e/docker-compose.yml ${command}`,
    {
      cwd: root,
      stdio: 'inherit',
    },
  );
}
