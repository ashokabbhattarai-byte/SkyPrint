# Supabase PostgreSQL Setup & Speed Optimization Guide (Sky Print Monorepo)

This guide explains **exactly which Supabase URLs to copy**, where to put them in the monorepo (`apps/api` & `apps/web`), and how to configure caching and pooling for the **fastest possible response time**.

---

## 1. Which Tab to Choose in Supabase ("Connect to your project")

In the Supabase **Connect** modal (shown in your screenshot):
- **Do NOT use the `Framework -> Next.js` (`NEXT_PUBLIC_SUPABASE_*`) snippet** for database queries. Our architecture keeps all database access securely inside **NestJS (`apps/api`)** — never directly from the browser.
- Instead, click **`ORM`** (and choose **Prisma**) or **`Direct`** and copy the **Connection Pooler** URLs below.

---

## 2. The Two URLs You Need (And Why)

Supabase gives you different ports/hosts. Using the right one is critical for both **speed** and **compatibility** on free hosting:

| Purpose | Env Variable | Host & Port | Why Use This |
| :--- | :--- | :--- | :--- |
| **App Queries (Fastest)** | `DATABASE_URL` | `aws-0-ap-south-1.pooler.supabase.com:6543` (`?pgbouncer=true`) | **Transaction Pooler (Mumbai)**. Pre-warmed PgBouncer pool eliminates Postgres connection startup delay, and works over **IPv4** (required by Render/Koyeb/Vercel). |
| **Migrations Only** | `DIRECT_URL` | `aws-0-ap-south-1.pooler.supabase.com:5432` (Session Pooler) | **Session Pooler (IPv4)**. Required by `prisma migrate` because transaction mode (`:6543`) does not support migration locks. |

> **Important:** Ensure your Supabase project region is **Mumbai (`ap-south-1`)** for the lowest latency from Nepal (`~35–55 ms`).

---

## 3. Environment Variables Setup

### A. Backend (`apps/api/.env`)
Create `apps/api/.env` (already git-ignored by `.gitignore`):

```env
NODE_ENV=development
PORT=4000
CORS_ORIGIN=http://localhost:3000

# Admin Auth (must match apps/web/.env.local)
AUTH_SECRET=replace-with-a-long-random-32-char-secret
ADMIN_EMAIL=admin@skyprint.com.np
ADMIN_PASSWORD=YourStrongPasswordHere

# Supabase Mumbai PostgreSQL (Transaction Pooler for speed)
DATABASE_URL="postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-DB-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=5"

# Supabase Session Pooler (for Prisma migrations)
DIRECT_URL="postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-DB-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres"
```

> **URL-encoding tip:** If your database password contains special characters like `@`, `#`, `$`, or `%`, URL-encode them (e.g. `@` → `%40`).

### B. Frontend (`apps/web/.env.local`)
Create `apps/web/.env.local` (already git-ignored):

```env
# Must match apps/api/.env
AUTH_SECRET=replace-with-a-long-random-32-char-secret
ADMIN_EMAIL=admin@skyprint.com.np
ADMIN_PASSWORD=YourStrongPasswordHere

# NestJS API URL (local dev vs production)
API_INTERNAL_URL=http://localhost:4000/api
```

---

## 4. Prisma Setup in `apps/api` (Fast Singleton Pattern)

1. **Install Prisma in `apps/api`:**
   ```bash
   pnpm --filter @skyprint/api add @prisma/client
   pnpm --filter @skyprint/api add -D prisma
   ```

2. **Configure `apps/api/prisma/schema.prisma`:**
   ```prisma
   generator client {
     provider = "prisma-client-js"
   }

   datasource db {
     provider  = "postgresql"
     url       = env("DATABASE_URL")
     directUrl = env("DIRECT_URL")
   }

   model QuoteRequest {
     id           String   @id @default(cuid())
     customerName String
     phone        String
     service      String
     details      String
     status       String   @default("New")
     notes        String?
     createdAt    DateTime @default(now())

     @@index([status, createdAt(sort: Desc)])
   }

   model ServiceCategory {
     id            String   @id
     number        String
     title         String
     tagline       String
     description   String
     image         String
     accent        String
     layoutVariant String
     items         String[]
     sortOrder     Int      @default(0)

     @@index([sortOrder])
   }

   model PortfolioItem {
     id                     String  @id
     title                  String
     category               String
     image                  String
     finishSpec             String
     dimensions             String
     description            String
     isRepresentativeSample Boolean @default(true)
     sortOrder              Int     @default(0)

     @@index([category, sortOrder])
   }

   model GalleryItem {
     id        String  @id
     title     String
     category  String
     image     String
     caption   String
     spec      String?
     aspect    String? @default("standard")
     sortOrder Int     @default(0)

     @@index([category, sortOrder])
   }

   model SiteSettings {
     id            Int    @id @default(1)
     companyName   String
     shortName     String
     tagline       String
     phone         String
     mobilePrimary String
     mobileSecondary String
     email         String
     fullAddress   String
     googleMapsUrl String
     heroTitle     String
     heroSubtitle  String
   }
   ```

3. **Push schema & generate client:**
   ```bash
   pnpm --filter @skyprint/api exec prisma db push
   pnpm --filter @skyprint/api exec prisma generate
   ```

4. **Pre-connect Prisma at NestJS Boot (`PrismaService`):**
   Calling `await this.$connect()` inside `onModuleInit()` keeps a warm pooled connection ready **before** the first customer request arrives, avoiding cold connection latency.

---

## 5. Five Rules to Get the Fastest Possible Response Time

1. **Edge-Cache Public Reads in Next.js (`< 30 ms`):**
   Fetch public CMS data (`/api/services`, `/api/portfolio`, `/api/gallery`, `/api/settings`) using Next.js `fetch` with ISR caching (`next: { revalidate: 300, tags: ["cms"] }`). Customers in Nepal hit **Vercel/Cloudflare Mumbai Edge** (`~20–35 ms`) instead of waiting for a round-trip to Singapore NestJS + Supabase on every page load.
2. **Instant Cache Busting on Admin Save:**
   When an admin updates Services, Showcase, Gallery, or Settings in `/admin/*`, call a Next.js route (`POST /api/revalidate`) that runs `revalidateTag("cms")`. Public pages stay ultra-fast **and** reflect admin edits immediately.
3. **Keep `QuoteRequest` Writes Direct (`POST /api/quotes`):**
   Only customer enquiry submissions (`POST /api/quotes`) and `/admin/*` requests hit NestJS + Supabase live—taking `~50–90 ms` total.
4. **Always Use `select` & Indexes:**
   Add database indexes (included in the schema above) and avoid `SELECT *` on large text fields when listing summaries.
5. **Keep Both Free Tiers Warm (`$0/mo`):**
   Update `/api/health` in `apps/api` to run a tiny `SELECT 1` query and point a free **[UptimeRobot](https://uptimerobot.com)** 5-minute monitor at `https://api.skyprint.com.np/api/health`. This prevents Render/Koyeb container sleep **and** prevents Supabase's 7-day inactivity pause.
