# admin-dashboard

Web UI for OptiBot: a public **chat** (`/chat`) and an admin area (**dashboard**, **articles**, **sync history**). Next.js (App Router) + TypeScript, Tailwind CSS + shadcn/ui-style components, TanStack Query, Axios. It only talks to the `optibot-api` REST API; no secret is built into the bundle.

## Setup

```bash
cp .env.example .env     # every value is read from .env; a missing one stops the app with a clear error
npm install
npm run dev              # http://localhost:$PORT (3001 in the sample)
```

| Variable | Meaning |
|---|---|
| `NEXT_PUBLIC_API_URL` | backend base URL, ending in `/api/v1` (its `CORS_ORIGIN` must contain this app's origin) |
| `NEXT_PUBLIC_PAGE_SIZE` | rows per page in the articles table and sync history |
| `NEXT_PUBLIC_SYNC_POLL_MS` | polling interval of `GET /sync/status` while a sync runs |
| `NEXT_PUBLIC_SEARCH_DEBOUNCE_MS` | wait after the last keystroke before searching articles |
| `NEXT_PUBLIC_DEMO_ADMIN_TOKEN` | optional, demo deployments only: shows an **Admin** button on `/login`. It ends up in the public bundle, so use a throwaway `ADMIN_API_TOKEN` on the demo backend; leave empty to disable |
| `PORT` | port of `dev`/`start` (and the host port in compose) |

`NEXT_PUBLIC_*` values are inlined at build time: rebuild after changing them.

## Pages

- `/chat`: ask questions, Markdown answers with **Sources**, retry on 502/503/network errors, **New Chat**; the open conversation survives a reload, and a logged-in admin also sees the list of all past conversations.
- `/login`: enter the backend's `ADMIN_API_TOKEN`. It is kept in `sessionStorage` for the browser session only and sent as `Authorization: Bearer`. The admin pages below redirect here without it, and a 401 from the API logs you out.
- `/dashboard`: totals (new / updated / skipped), last sync, recent syncs, **Sync now**.
- `/articles`: paginated table, debounced title search, status filter; `/articles/[id]` shows the stored Markdown.
- `/sync`: full history and **Sync now** (polls until the job ends, then refreshes the data; a 409 follows the job already running).

The admin guard is client-side: it keeps the UI closed, while the real protection is the backend rejecting `/sync/*` and `/dashboard/*` without the token.

## Scripts

`npm run lint`, `npm run typecheck`, `npm test` (Vitest + Testing Library), `npm run build`, `npm start`.

## Docker

```bash
docker compose up --build      # reads .env; the NEXT_PUBLIC_* values are passed as build args
```

## Deploy (Vercel / Railway / Render)

Set the four `NEXT_PUBLIC_*` variables at build time (`NEXT_PUBLIC_API_URL` = the deployed backend `/api/v1`), add the frontend origin to the backend's `CORS_ORIGIN`, then use `npm run build` and `npm start`.

## Layout

`src/app` pages only; `src/features/{chat,articles,sync,dashboard}` components and hooks; `src/components` shared UI; `src/lib` API client, config, errors, auth; `src/types` API types.
