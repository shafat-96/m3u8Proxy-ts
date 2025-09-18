# M3U8 Proxy Server (TypeScript)

A TypeScript implementation of an M3U8 proxy server that helps bypass CORS issues when loading HLS playlists and segments in the browser. It mirrors the behavior of the Cloudflare Worker/Bunny Edge Script versions but runs as a Node.js server.

## Features

- Rewrites HLS playlists to point segments and keys through the proxy
- Optional recursive handling of nested `.m3u8` playlists (uses `PUBLIC_URL`)
- CORS with allowlist via `ALLOWED_ORIGINS`
- Simple Express server, production-ready Dockerfile

## Endpoints

- `GET /m3u8-proxy?url=<m3u8_url>&headers=<json>`
  - Fetches the M3U8 at `url`, removes alternate audio lines, rewrites:
    - `#EXT-X-KEY` absolute URLs to `/ts-proxy`
    - Non-comment lines:
      - If line looks like an m3u8 path → `/m3u8-proxy` with absolute URL
      - Otherwise → `/ts-proxy` with absolute URL
- `GET /ts-proxy?url=<segment_or_key_url>&headers=<json>`
  - Proxies segments or keys with provided headers

`headers` query is an optional JSON string of headers to send to the origin, e.g. `{ "Referer": "https://example.com" }`.

## Environment

Copy `.env.example` to `.env` and fill in values:

- `HOST` (default `0.0.0.0`)
- `PORT` (default `3000`)
- `PUBLIC_URL` — the public base URL of THIS server, used to rewrite nested playlists. Example: `https://your-domain.com` or `http://localhost:3000`.
- `ALLOWED_ORIGINS` — comma-separated allowlist for CORS. Use `*` to allow all.

## Development

Install dependencies and start in watch mode:

```bash
npm install
npm run dev
```

Server runs at `http://HOST:PORT` (defaults to `http://0.0.0.0:3000`).

## Build and Run

```bash
npm run build
npm start
```

## Docker

Build and run with Docker:

```bash
docker build -t m3u8proxy-ts .
docker run --rm -p 3000:3000 --env-file .env m3u8proxy-ts
```

## Usage Example

Directly use a proxied URL in your player:

```
http://<PUBLIC_URL>/m3u8-proxy?url=https%3A%2F%2Fexample.com%2Fpath%2Fmaster.m3u8
```

Or with headers (URL-encoded JSON):

```
http://<PUBLIC_URL>/m3u8-proxy?url=...&headers=%7B%22Referer%22%3A%22https%3A%2F%2Fexample.com%22%7D
```

## Notes

- Node 20+ is recommended (uses global `fetch`).
- If you plan to rewrite nested playlists, set `PUBLIC_URL` to your server’s public base URL.
