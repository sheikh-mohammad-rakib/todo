## Plan: Todo app with Next.js, Prisma, and NeonDB

TL;DR — Add Prisma to the existing Next.js app, wire it to a Neon (Postgres) connection string, implement a minimal `Todo` model, create server API route handlers (CRUD) under the app router, and build a simple UI in `app/page.tsx` to list/create/update/delete todos. Use `pnpm` for installs (workspace already uses pnpm).

**Steps**
1. Add dependencies and tooling (pnpm): install `@prisma/client` and `prisma` (dev). (*blocks: none*)
2. Initialize Prisma: create `prisma/schema.prisma` with `datasource` (provider = "postgresql", url = env("DATABASE_URL")) and `generator client`.
3. Add `Todo` model in the schema:
   - `id` Int @id @default(autoincrement())
   - `title` String
   - `completed` Boolean @default(false)
   - `createdAt` DateTime @default(now())
4. Add environment file: create `.env.example` / instruct user to set `.env.local` with `DATABASE_URL=` pointing to the Neon connection string. (Decision: use `DATABASE_URL` env var name to be compatible with Prisma/Next deploys.)
5. Generate the client & apply schema:
   - Option A (recommended for development): `pnpm prisma migrate dev --name init` to create migration and generate client.
   - Option B (faster): `pnpm prisma db push` then `pnpm prisma generate` (no migration history)
6. Add a safe singleton Prisma client for Next.js server runtime at `lib/prisma.ts` to avoid connection exhaustion in dev / serverless.
7. Implement server API routes using the app router:
   - `app/api/todos/route.ts` — GET (list), POST (create)
   - `app/api/todos/[id]/route.ts` — PATCH (toggle/update), DELETE
   - Each route imports the singleton `prisma` and returns JSON responses with appropriate status codes.
8. Implement frontend UI (in `app/page.tsx`):
   - Fetch `/api/todos` server-side or client-side with React hooks.
   - Provide a form to create a todo, buttons to toggle completion and delete.
   - Keep UI minimal; use fetch to call API routes.
9. Local verification and dev workflow:
   - Start dev server: `pnpm dev` (or `pnpm run dev` if script name differs).
   - Run migrations: `pnpm prisma migrate dev` (if using migrations).
   - Test endpoints with `curl` or Postman; exercise UI in browser.
10. Deployment notes:
   - Set `DATABASE_URL` in Neon and in your deployment environment (Vercel, etc.).
   - Use Prisma migrations in CI or run deploy-time migration strategy.

**Relevant files (to create/modify)**
- `prisma/schema.prisma` — create schema with `datasource` and `generator` and `model Todo`.
- `.env.example` — show `DATABASE_URL=` placeholder.
- `lib/prisma.ts` — Prisma client singleton.
- `app/api/todos/route.ts` — GET/POST handlers.
- `app/api/todos/[id]/route.ts` — PATCH/DELETE handlers.
- `app/page.tsx` — UI that consumes the API.
- `package.json` — add `prisma` devDependency and `@prisma/client`; update `scripts` with `prisma` shortcuts if desired.

**Verification**
1. Install deps: `pnpm install` then `pnpm prisma generate`.
2. Apply schema: `pnpm prisma migrate dev --name init` (or `pnpm prisma db push`).
3. Run dev server: `pnpm dev` and open `http://localhost:3000`.
4. Use `curl` to confirm API endpoints respond (GET/POST/PATCH/DELETE return correct status and JSON).

**Decisions / Assumptions**
- Package manager: `pnpm` (workspace has `pnpm-lock.yaml`).
- Next app uses the `app/` directory (app router); API routes will be implemented as `route.ts` files there.
- Env var name: `DATABASE_URL` (keeps Prisma and typical deploy flows compatible).

**Further Considerations**
1. Connection pooling: for Neon, consider using a connection pooler like PgBouncer or Prisma Data Proxy if scaling to many connections.
2. Migrations in CI: decide whether to run `prisma migrate deploy` in your CI/CD pipeline.
3. Authentication & multi-user data: out of scope for initial MVP; plan for user ownership if needed later.

If this plan looks good, I can (choose one):
- scaffold the Prisma schema, `lib/prisma.ts`, API routes, and UI files (no installs), or
- also run `pnpm` installs and create the `.env.example` file locally (I will not deploy or expose secrets).