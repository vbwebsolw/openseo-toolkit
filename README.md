# OpenSEO Toolkit

An MIT-licensed, open-source toolkit for evaluating page metadata. This starter includes a Next.js interface, a Fastify API and a shared TypeScript analyzer. PostgreSQL persistence and Redis caching are optional for local development.

## Quick start

Install Node.js 24 and pnpm 11.25.0, then run from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000. Enter a title, description, H1 headings and an optional canonical URL. The API runs at http://127.0.0.1:3001. By default, the most recent 1,000 analyses live in memory and disappear when the API restarts.

## Project layout

| Path | Purpose |
| --- | --- |
| `apps/web` | Next.js interface and API proxy |
| `apps/api` | Fastify endpoints and data adapters |
| `packages/core` | Framework-independent analysis rules |
| `docs` | API and deployment notes |
| `.github/workflows` | Continuous integration |

## Checks

```sh
pnpm build
pnpm typecheck
pnpm test
```

The build compiles the shared package before its consumers. Run it once before invoking package-level checks directly. CI runs these commands on pushes to `main` and pull requests.

## Services

For durable records and caching, start PostgreSQL and Redis using `docker compose up -d`, then set `DATABASE_URL` and `REDIS_URL` in your shell before starting the API. Example values are in `.env.example`. The API creates its initial table at startup. See [deployment notes](docs/deployment.md) for configuration details.

## Scope

The analyzer operates on supplied metadata. It does not crawl websites, measure rankings or guarantee search engine performance. Length thresholds are editorial heuristics and the score is the percentage of four checks that pass.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development and review guidance. Distributed under the [MIT license](LICENSE).
