# admin-dashboard

Next.js + TypeScript, Tailwind CSS + shadcn/ui, TanStack Query, Axios. Talks to the OptiBot backend API only — no secrets live here.

## Setup
1. `cp .env.example .env.local` and set `NEXT_PUBLIC_API_URL` (backend `/api/v1` URL).
2. `npm install` (tooling is already configured: ESLint + Git hooks).
3. Add Next.js. `create-next-app .` refuses to run here because the folder is not empty: scaffold in a temporary folder and copy the files over, or install manually (`npm i next react react-dom`).
4. `npm run dev`.

## Layout
- `src/app/chat` chat UI, `src/app/dashboard` admin dashboard
- `src/features/{chat,articles,sync}` feature modules
- `src/components`, `src/lib`, `src/hooks`
