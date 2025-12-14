## YSA Connection Platform

Production-ready MVP for Young Single Adult stake and ward leaders to coordinate member stewardship, visits, and reporting. The stack pairs **Next.js App Router**, **Supabase Postgres/Auth/RLS**, **shadcn UI + Tailwind**, and **Mapbox** for geospatial workflows. The application is mobile-first, installable as a PWA, and enforces stewardship boundaries through row level security.

---

## Prerequisites

- [Node.js 18+](https://nodejs.org/) (Project uses npm)
- [Supabase CLI](https://supabase.com/docs/guides/cli) for local database + auth
- [Mapbox account](https://account.mapbox.com/) for geocoding and tiles
- Optional: [Vercel CLI](https://vercel.com/docs/cli) for deployment

---

## Environment Variables

Copy `.env.example` and populate secrets for local work:

```bash
cp .env.example .env.local
```

Variable notes:

- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase project URL and anon key.
- `SUPABASE_SERVICE_ROLE_KEY` — Required for the daily edge function and protected scripts.
- `NEXT_PUBLIC_MAPBOX_TOKEN` — Mapbox token with Maps + Geocoding scopes.
- `NOTIFY_FROM_EMAIL` — Outbound email identity for future notifications.

---

## Local Supabase Setup

1. **Start the local stack**
   ```bash
   supabase start
   ```
   The CLI will expose Postgres, auth, and the Kong gateway.

2. **Apply migrations**
   ```bash
   supabase migration up
   ```

3. **Seed baseline data**
   ```bash
   supabase db reset --skip-init-data --seed
   ```
   This runs `supabase/seeds/seed.sql`, provisioning:
   - `Salt Lake YSA Stake` with Downtown + Valley wards
   - Stake leader, ward leaders, and viewers with hashed passwords
   - 50 members with map-ready coordinates and diverse statuses
   - Visit + interaction history to exercise dashboards

---

## Running the Web App

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` and sign in with one of the seeded accounts, e.g.

- Stake leader: `stake.leader@example.com` / `StakeLeader1!`
- Downtown ward leader: `downtown.leader@example.com` / `WardLeader1!`

The PWA service worker automatically precaches the app shell, `members`, `visits`, `map`, and `reports` routes for offline reference of assigned lists and recent visit forms.

---

## Daily Status Automation

The Supabase edge function `daily_status_job` lives in `supabase/functions/daily_status_job`. It recomputes member engagement states and creates notifications when profiles lapse into `needs_visit`.

**Local run:**

```bash
supabase functions serve daily_status_job --env-file .env.local
```

**Schedule in Supabase dashboard:**

1. Deploy the function: `supabase functions deploy daily_status_job`
2. Configure a daily cron via Supabase Edge Functions UI or CLI

---

## RLS Verification Script

Confirm policies for stake leaders, ward leaders, and viewers with:

```bash
npm run rls:test
```

The script signs in with the seeded credentials and reports read/update capabilities per role. Ensure the env file contains Supabase URL + anon key before running.

---

## Mapbox & Geocoding

- All member creates/updates attempt geocoding via the Mapbox Geocoding API.
- Failed geocodes surface a clear message and allow manual latitude/longitude entry.
- The map is powered by `mapbox-gl` with clustering, status-coloured pins, and a searchable drawer for quick actions.

Ensure `NEXT_PUBLIC_MAPBOX_TOKEN` is available at build-time and runtime (Vercel environment variables).

---

## Testing Stewardship Boundaries

Stewardship is enforced via Supabase RLS:

- Stake leaders may read/update all wards within the stake.
- Ward leaders may read/update only their ward.
- Viewers have read-only access scoped to their assignment.

Use the seeded accounts together with the RLS script to validate:

1. Stake leader sees both wards on the dashboard and map.
2. Ward leader scope collapses to their ward.
3. Viewer cannot mutate records (update attempt returns `update allowed: false`).

---

## Deployment (Vercel)

1. Create a Supabase project and load migrations + seed:
   ```bash
   supabase db push
   supabase db seed
   ```
2. Configure environment variables in Vercel (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_MAPBOX_TOKEN`, `NOTIFY_FROM_EMAIL`).
3. Deploy:
   ```bash
   npm run build
   vercel deploy
   ```

The build output is fully static with dynamic routes backed by Supabase. Confirm the service worker is available at `/sw.js` for installable behaviour.

---

## Project Structure Highlights

- `src/app` — App Router routes grouped by auth (`(auth)`), protected application (`(protected)`), and all core pages.
- `src/components` — shadcn-based UI components, map wrappers, dashboards, visits, and reports.
- `src/lib` — Supabase server/browser clients, geocoding helper, RBAC utilities, and shared constants.
- `supabase/migrations` — SQL schema, RLS policies, reporting views, and notification table.
- `supabase/functions` — Edge function for daily status recalculation.
- `scripts/rls-check.mjs` — Lightweight policy test harness.

---

## Operational Notes

- **Audit Logging**: All programmatic updates insert into `audit_log` with role context. Extend server actions to include `action: "read"` if you need read auditing at scale.
- **Accessibility**: Forms use labeled inputs, map controls expose ARIA labels, and the drawer honours keyboard focus traps.
- **Privacy**: Client components avoid logging PII — ensure future instrumentation follows the same principle.

Please see issue tracker or open tasks for stretch items (SMS reminders, calendar sync, CSV import wizard, route batching).
