<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## SkyPrint Project & Domain Rules

1. **Confirm Before Assuming Domain/UX Structure**
   - Never blindly assume business categories, form field labels, copy, or content semantics (for example: treating Gallery as printer-only when it is used for major projects, festival campaigns, client installations, events, and studio highlights; or calling Services "departments").
   - Whenever a requirement touches user-facing terminology, category lists, schema/field meanings, or layout workflows, ask the user to confirm the exact structure and labels before implementing.

2. **Accurate Naming Across the System**
   - **Services**: Simply the list of printing and advertising services provided (never "departments").
   - **Showcase**: Selected print proofs, materials, finishes, and completed work specs.
   - **Gallery**: General visual showcase for major projects, events & festivals (e.g. festival wishes/campaigns), client work, and studio highlights — not restricted to press/machinery specs.

3. **Architecture & Ports**
   - Frontend (`apps/web`): Next.js on port `4000`, proxying `/api/*` to `apps/api`.
   - Backend (`apps/api`): NestJS + Prisma (Supabase PostgreSQL) on port `5000`.
