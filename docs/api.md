# API reference

The API listens on `127.0.0.1:3001` by default. The web app proxies `/api/*` to the API.

## Health

`GET /health` returns `200` with `{ "status": "ok" }` when the application is running. It does not check external service readiness.

## Create an analysis

`POST /analyses` accepts JSON with `title`, `description`, `h1` and an optional `canonical` string.

```json
{
  "title": "A practical guide to gardening",
  "description": "Learn how to grow herbs in small spaces throughout the year.",
  "h1": ["Gardening guide"],
  "canonical": "https://example.com/guide"
}
```

The response is `201` with `id`, `createdAt`, `page` and `analysis`. The analysis contains a score and a list of findings with an `id`, `level` and `message`. Invalid input returns `400`.

## Retrieve an analysis

`GET /analyses/:id` returns the stored record or `404` when it is unavailable. An invalid ID returns `400`. Memory records are evicted after the store reaches 1,000 entries.

## Rules

The current rules check title and description length, one nonempty H1 and the presence of a canonical value. The score is the proportion of passing rules multiplied by 100. Rules are advisory and may change as the project evolves.
