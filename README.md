# Deal4Wheels

**Drive home a better deal. Buy smarter. Together.**

Deal4Wheels (`deal4wheels.in`) is a multilingual (English default, Hindi, Gujarati) car-buying group facilitation web application with a role-based admin panel (`/admin`).

## Business & Compliance Model

- **Facilitator, Not a Dealer:** Deal4Wheels coordinates serious passenger four-wheeler buyers into groups, discusses coordinated group arrangements with authorised car dealers, and hands over interested-buyer lists.
- **Zero Buyer Fee:** Buyers pay Deal4Wheels nothing at any stage and purchase directly from the authorised dealer.
- **Services Not Provided:** No vehicle sales, finance, insurance, RTO/documentation, test drives, inspections, delivery, or after-sales service.
- **Privacy First:** No user-to-user chat, public profiles, forums, or visible member lists. Optional aggregate interest counts are strictly anonymous and controlled by admin toggle.
- **Mainstream Four-Wheelers Only:** Hatchbacks, sedans, compact SUVs, mid-size SUVs, MPVs, and EVs (no luxury brands/categories).

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling & Animation:** Tailwind CSS + Framer Motion + Lucide Icons
- **Multilingual:** `next-intl` (English `en`, Hindi `hi`, Gujarati `gu`, cookie persisted, strict build-time key parity check)
- **Database & ORM:** PostgreSQL + Prisma
- **Validation & Forms:** Zod + React Hook Form
- **Auth & Email:** `jose` JWT HTTP-only sessions with `tokenVersion` revocation, `bcryptjs`, Nodemailer SMTP

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your PostgreSQL connection string, `AUTH_SECRET`, email settings, and `INITIAL_SUPER_ADMIN_*` credentials:
   ```bash
   cp .env.example .env
   ```

3. **Run Prisma migrations and seed the database:**
   ```bash
   npx prisma generate
   npm run db:migrate
   npm run db:seed
   ```
   - In development, you can also use `npx prisma migrate dev` or `npx prisma db push`.
   - `npm run db:seed` creates:
     - The initial `SUPER_ADMIN` from `INITIAL_SUPER_ADMIN_*` env vars (with `mustChangePassword = true`)
     - 8 sample non-luxury `CarGroup` entries (`isSample = true`)
     - 12 multilingual FAQs (`en`, `hi`, `gu`)
     - 3 sample testimonials (`isSample = true`)
     - Default `SiteSetting` entries (`office`, `hero`, `banners`, `seo`, `policies`, `home_sections`)

4. **Start development server:**
   ```bash
   npm run dev
   ```

## Environment Variables

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection URL |
| `AUTH_SECRET` | Random 32+ char secret for signing admin session cookies |
| `APP_URL` / `NEXT_PUBLIC_SITE_URL` | Public canonical URL (e.g. `https://deal4wheels.in`) |
| `OFFICE_NOTIFICATION_EMAIL` | Office email receiving Join Group & Contact form alerts |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional SMTP credentials (when `SMTP_HOST` is blank in dev, emails log to console) |
| `INITIAL_SUPER_ADMIN_NAME`, `INITIAL_SUPER_ADMIN_EMAIL`, `INITIAL_SUPER_ADMIN_MOBILE`, `INITIAL_SUPER_ADMIN_PASSWORD` | Required only when running `npm run db:seed` |

## Translation Workflow

- UI translation files live in `messages/en.json`, `messages/hi.json`, and `messages/gu.json`.
- There is **no silent fallback** to English: missing keys display `[MISSING:<locale>:<key>]` at runtime, and `npm run i18n:check` fails `npm run build` if any key differs or is empty across `en`, `hi`, and `gu`.
- Run manually anytime:
  ```bash
  npm run i18n:check
  ```
- Dynamic admin-managed content (Car Groups, FAQs, Office details, Hero, Banners, Policies, SEO) stores `en`, `hi`, and `gu` values directly in PostgreSQL.

## Brand Assets

Brand vector & raster assets are included in `public/brand/` and `public/images/groups/`:
- `public/brand/logo-mark.svg`, `logo-wordmark-light.svg`, `logo-wordmark-dark.svg`
- `public/brand/logo.png`, `logo-dark.png`, `logo-icon.png`, `apple-touch-icon.png`, `og-share.png`
- `public/favicon.ico`, `public/favicon.svg`, `src/app/icon.png`

Regenerate PNG/ICO assets from SVGs if edited:
```bash
node scripts/generate-brand-assets.mjs
```

## Admin Panel & Security

- Login at `/admin/login` (no public forgot-password flow).
- First sign-in with the seeded `SUPER_ADMIN` or a `SUPER_ADMIN`-created temporary password redirects to `/admin/change-password`, forces a new strong password, and increments `tokenVersion` to invalidate prior sessions.
- Roles enforced server-side on every page & API route: `SUPER_ADMIN`, `ADMIN`, `STAFF`.

## Deployment Options (Domain: `deal4wheels.in` on Hostinger)

The app is deployment-agnostic Next.js + PostgreSQL. Common options:
1. **Vercel + Managed PostgreSQL (Neon / Supabase / RDS):** Connect repo, set env vars, run `npx prisma migrate deploy && npm run db:seed`, point `deal4wheels.in` DNS on Hostinger (`A` / `CNAME`) to Vercel.
2. **Railway / Render / Fly.io:** Deploy Next.js service + PostgreSQL add-on, run `npm run build` and `npm run start`, configure Hostinger DNS.
3. **Hostinger VPS (Ubuntu + Node 22 + PostgreSQL + Nginx + PM2):** Clone repo, configure `.env`, run `npm run db:migrate`, `npm run db:seed`, `npm run build`, run `npm run start` via PM2 behind Nginx with Let's Encrypt SSL.
