# Sky Print & Advertising — Free, Low-Latency Deployment & PostgreSQL Guide

This guide outlines a **100% free-tier**, **low-latency** production architecture for the Sky Print monorepo (`apps/web` Next.js + `apps/api` NestJS + PostgreSQL), optimized for visitors in **Birtamode / Nepal** using a free `.com.np` domain.

---

## 1. Architecture Overview (All-Free Stack)

| Layer | Recommended Provider (Free Tier) | Nearest Region to Nepal | Expected Latency from Nepal |
| :--- | :--- | :--- | :--- |
| **Domain** | **Mercantile (`.com.np`)** | Nepal | Free forever for `.np` entities |
| **DNS, CDN & SSL** | **Cloudflare Free** | Kathmandu / New Delhi / Mumbai PoPs | `~10–25 ms` (cached assets) |
| **Frontend (`apps/web`)** | **Vercel Free (Hobby)** | Mumbai (`bom1`) / Singapore (`sin1`) | `~35–60 ms` |
| **Backend (`apps/api`)** | **Render Free** or **Koyeb Free** | Singapore (`sin`) | `~65–90 ms` |
| **Database (PostgreSQL)** | **Supabase Free** (Primary Pick) | **Mumbai (`ap-south-1`)** | `~35–55 ms` |
| **Image Uploads (Admin)** | **Cloudinary Free** (or Supabase Storage) | Global + India/SG CDN | `~20–40 ms` |

---

## 2. Free PostgreSQL Database Options & Comparison (Latency-First for Nepal)

Because Sky Print's customers are primarily in **Birtamode / Nepal**, database region proximity and cold-start behavior are the #1 factors for speed.

### Provider Comparison Matrix

| Provider | Free Storage & Limits | Nearest Region to Nepal | Est. Latency (Nepal) | Cold Start / Expiry Behavior | Connection Pooling | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Supabase (Free)** | `500 MB` DB, `5 GB` egress/mo, `1 GB` file storage | **Mumbai (`ap-south-1`)** | **`~35–55 ms`** | **Always warm** while active; pauses after **7 days** of zero activity | Built-in **PgBouncer** (`:6543`) | **Best Overall (Fastest for Nepal)** |
| **Neon (Free)** | `0.5 GB` storage, `190` compute hrs/mo | **Singapore (`ap-southeast-1`)** | `~65–85 ms` | Scales to zero after **5 min** idle (`~300–500 ms` wake delay) | Built-in PgBouncer (`-pooler` host) | **Best Serverless Runner-Up** |
| **Aiven (Free)** | `1 GB` storage, `1` CPU, `1 GB` RAM | **Singapore / India** (varies by cloud) | `~55–90 ms` | **No auto-sleep / never expires** (dedicated small VM) | Built-in PgBouncer | **Best Zero-Sleep Alternative** |
| **CockroachDB (Basic)** | `10 GiB` storage, `50M` RUs/mo | **Singapore (`ap-southeast-1`)** | `~70–95 ms` | Serverless auto-scale (`~200–400 ms` cold wake) | Built-in wire pooling | Good if >1 GB data needed, slightly slower writes |
| **Render Postgres (Free)** | `1 GB` storage | **Singapore** | `~70–90 ms` | **Deleted after 30 days** on Free tier | External pooling needed | **Avoid for Production** (30-day expiry) |
| **Railway (Trial)** | `$5` one-time credit (30 days) | **Singapore** | `~70–90 ms` | Stops when `$5` trial credit ends | Manual | **Avoid for Free Forever** |

### Why **Supabase (Mumbai `ap-south-1`)** Wins for Sky Print
1. **Closest Region to Nepal:** Mumbai (`ap-south-1`) is `~35–55 ms` RTT from Nepal—nearly twice as fast as Singapore and 4× faster than US/EU regions.
2. **Zero 5-Minute Cold Sleep:** Unlike Neon, Supabase does not suspend your database after 5 minutes of idle time, so customer order/enquiry submissions (`POST /api/quotes`) stay consistently fast.
3. **Preventing the 7-Day Pause (Free):** Set up a free **[UptimeRobot](https://uptimerobot.com)** monitor pinging `https://api.skyprint.com.np/api/health` (or a lightweight DB `SELECT 1` health route) so the database never hits 7 days of inactivity.
4. **Built-in PgBouncer (`:6543`):** Prevents connection exhaustion when NestJS or serverless functions scale.

### Speed Rule for Public Pages
Even with fast Mumbai PostgreSQL (`~45 ms`), **never block public page loads on live DB queries every visit**:
- Use **Next.js `fetch(..., { next: { revalidate: 300 } })`** (5-minute ISR cache) or **On-Demand Revalidation** triggered when the Admin saves changes in `/admin/services`, `/admin/showcase`, `/admin/gallery`, or `/admin/settings`.
- Result: Customers on mobile phones get **`< 30 ms` edge-cached responses** while Admin edits appear immediately.

---

## 3. Free `.com.np` Domain & Cloudflare DNS Setup

### Step A: Register `skyprint.com.np` (Free)
1. Go to **[register.com.np](https://register.com.np)** (Mercantile Communications).
2. Create an account and request **`skyprint.com.np`** (or `skyprintadv.com.np` if taken).
3. Upload required documents for a **Pvt. Ltd.** company:
   - Company Registration Certificate (OCR / Banijya Bibhag)
   - PAN / VAT Certificate
   - Official Cover Letter on **Sky Print & Advertising Pvt. Ltd.** letterhead requesting the domain registration (signed & stamped).
4. During registration, enter Cloudflare's nameservers (see Step B) or update them once approved (usually 1–3 business days).

### Step B: Cloudflare Free DNS + Edge Caching
1. Add `skyprint.com.np` to a free **[Cloudflare](https://dash.cloudflare.com)** account.
2. Copy the two assigned Cloudflare nameservers into `register.com.np`.
3. Enable **SSL/TLS → Full (Strict)** and **Always Use HTTPS**.

---

## 4. Deploying Frontend (`apps/web`) & Backend (`apps/api`)

### Frontend: Deploy `apps/web` to **Vercel (Free)**
1. Push the monorepo to GitHub.
2. In Vercel, import the repository and set:
   - **Root Directory:** `apps/web`
   - **Build Command:** `cd ../.. && pnpm --filter @skyprint/shared build && pnpm --filter @skyprint/web build`
   - **Install Command:** `cd ../.. && pnpm install`
3. Set Environment Variables in Vercel:
   - `AUTH_SECRET`: strong random 32+ char string (must match `apps/api`)
   - `API_INTERNAL_URL`: `https://api.skyprint.com.np/api` (your NestJS URL)
   - `ADMIN_EMAIL`: `admin@skyprint.com.np`
   - `ADMIN_PASSWORD`: strong production password
4. Attach custom domain `skyprint.com.np` and `www.skyprint.com.np` in Vercel → add the corresponding `A` / `CNAME` records in Cloudflare.

### Backend: Deploy `apps/api` (NestJS) to **Render (Free)** or **Koyeb (Free)**
1. Create a new Web Service pointing to your GitHub repo:
   - **Region:** **Singapore** (closest free Node.js host to Mumbai/Nepal)
   - **Build Command:** `pnpm install && pnpm --filter @skyprint/shared build && pnpm --filter @skyprint/api build`
   - **Start Command:** `node apps/api/dist/main.js`
2. Set Environment Variables:
   - `NODE_ENV=production`
   - `PORT=4000`
   - `AUTH_SECRET` (same secret as Vercel)
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`
   - `CORS_ORIGIN=https://skyprint.com.np,https://www.skyprint.com.np`
   - `DATABASE_URL` (Supabase Mumbai connection string, port `6543` with `?pgbouncer=true`)
   - `DIRECT_URL` (Supabase direct connection string, port `5432` for Prisma migrations)
3. Map `api.skyprint.com.np` via Cloudflare `CNAME` to your Render/Koyeb hostname.
4. *(Optional Free Keep-Warm):* Use **[UptimeRobot](https://uptimerobot.com)** (free tier) to ping `https://api.skyprint.com.np/api/health` every 5 minutes so the free NestJS container stays warm during business hours.

---

## 5. Connecting PostgreSQL (Prisma Migration Plan)

Currently `apps/api` uses `JsonStoreService` (`apps/api/data/`) so the monorepo runs with zero external setup. When ready to switch to **Supabase PostgreSQL**:

1. **Install Prisma in `apps/api`:**
   ```bash
   pnpm --filter @skyprint/api add @prisma/client
   pnpm --filter @skyprint/api add -D prisma
   ```
2. **Define `apps/api/prisma/schema.prisma`:**
   - Models: `AdminUser`, `QuoteRequest`, `ServiceCategory`, `PortfolioItem`, `GalleryItem`, `SiteSettings`.
   - Use `datasource db { provider = "postgresql"; url = env("DATABASE_URL"); directUrl = env("DIRECT_URL") }`.
3. **Run initial migration against Supabase Mumbai:**
   ```bash
   pnpm --filter @skyprint/api exec prisma migrate dev --name init
   ```
4. **Swap `JsonStoreService` calls in `CmsController`** for `PrismaService` queries while keeping the exact same REST routes (`/api/quotes`, `/api/services`, `/api/portfolio`, `/api/gallery`, `/api/settings`) and `@skyprint/shared` types.

---

## 6. Image Uploads for Admin (`/admin/gallery` & `/admin/showcase`)

Instead of storing uploaded images on ephemeral Render/Vercel disks:
- Use **Cloudinary Free Tier** (`25 GB/month` bandwidth, automatic `f_auto,q_auto` WebP/AVIF delivery) or **Supabase Storage** (`1 GB` free).
- In NestJS, add a signed upload endpoint (`POST /api/media/signature` protected by `AdminAuthGuard`) so the Admin panel uploads directly to Cloudinary/Supabase and saves only the CDN URL in PostgreSQL.

---

## 7. Security Checklist Before Going Live
- [ ] Replace default `AUTH_SECRET` and `ADMIN_PASSWORD` with strong random values in Vercel + Render/Koyeb.
- [ ] Verify `/admin` redirects unauthenticated users to `/admin/login` on the server (`proxy.ts`).
- [ ] Verify `CORS_ORIGIN` only allows `https://skyprint.com.np` and `https://www.skyprint.com.np`.
- [ ] Enable Cloudflare **SSL Full (Strict)** and **Bot Fight Mode** (free).
- [ ] Add `https://skyprint.com.np` to `robots.txt` / sitemap (`sitemap.ts`) for local Birtamode & Jhapa SEO.
