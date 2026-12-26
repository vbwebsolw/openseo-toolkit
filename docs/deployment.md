# Configuration and deployment

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | API listen address |
| `PORT` | `3001` | API listen port |
| `DATABASE_URL` | unset | PostgreSQL connection string; enables durable storage |
| `REDIS_URL` | unset | Redis connection string; enables a five-minute analysis cache |
| `API_URL` | `http://127.0.0.1:3001` | API destination for Next.js rewrites |

Set variables in the process environment. The applications do not automatically load a root `.env` file. For PowerShell, for example, use `$env:DATABASE_URL = 'postgresql://openseo:openseo@localhost:5432/openseo'` and `$env:REDIS_URL = 'redis://localhost:6379'`.

The included Compose services are for local development. They use disposable example credentials. Run `docker compose up -d` to start them and `docker compose stop` to stop them. Data persists in the named PostgreSQL volume.

## Build and run

Run `pnpm build`, then start the API with `pnpm --filter @openseo/api start` and the web app with `pnpm --filter @openseo/web start` in separate terminals. Set `API_URL` before building the web app when its destination differs from the default, since Next.js rewrites are generated during the build.

This starter has no user accounts or access controls. Its record endpoint is intended for local or otherwise trusted deployments. Public multi-user hosting requires a separately designed access and data-retention model. Database initialization currently creates the first table at startup. Introduce versioned migrations before changing the schema.
