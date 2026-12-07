# Clash Arena — Admin Dashboard: Full Build Plan

> **Purpose of this document**
> This is a complete, self-contained specification for building a **web admin dashboard** for the Clash Arena mobile app. Hand this file to Claude Code (or any engineer) at the start of a **new, separate project**. It contains the product goals, tech stack, architecture rules, the shared database schema, all Supabase/RLS/SQL setup instructions, the full feature breakdown, and a phased, test-as-you-go build order.
>
> The dashboard connects to the **same Supabase project** the Clash Arena Flutter app already uses. It does **not** modify the mobile app. It is an internal, admin-only tool.

---

## 0. Product Context

**Clash Arena** is a competitive 1v1 match-tracking mobile app. Users join private "groups" (arenas), report match results against another member, the opponent confirms the result (via a `match_requests` approval flow), and a per-group leaderboard ranks members by points/wins/goal difference. There are also seasons, achievements, and an in-app notification system.

The **admin dashboard** is a web app for the app owner/operators to **observe and control everything**: users, groups, matches, match requests, notifications, and analytics. Admins need to be able to view, search, filter, edit, and delete records, resolve disputes, void bad matches, ban/disable abusive users, and see rich analytics about app health and engagement.

### Primary goals

1. **Full visibility** — a single place to see every user, group, match, request, and notification, with search/filter/sort/pagination.
2. **Moderation & control** — delete/void matches, ban/disable/delete users, archive/delete groups, resolve disputes, force-expire stale requests, remove group members, reassign ownership.
3. **Analytics** — KPIs and charts covering growth, engagement, match integrity, group health, and notification performance.
4. **Safety** — every destructive action is confirmed, logged to an audit trail, and permission-gated. No accidental data loss.
5. **Beautiful, professional UX** — polished, animated, responsive, dark-mode-first UI that feels like a premium SaaS admin console (think Linear / Vercel / Supabase dashboard quality), not a Bootstrap CRUD table.

---

## 1. Recommended Tech Stack

Choose modern, well-supported, type-safe tooling. This stack is the recommended default — do not substitute lightly.

| Concern | Choice | Why |
|---|---|---|
| Framework | **React 18 + TypeScript** | Ecosystem, hiring, component model |
| Build tool | **Vite** | Fast dev/build, simple config |
| Routing | **React Router v6** (data routers) | Standard SPA routing, loaders |
| Data fetching / cache | **TanStack Query (React Query) v5** | Server-state caching, mutations, invalidation, optimistic updates |
| Backend client | **@supabase/supabase-js v2** | Direct DB/Auth/Realtime access |
| UI components | **shadcn/ui** (Radix primitives) + **Tailwind CSS** | Accessible, unstyled-then-themed, own the code, no lock-in |
| Charts | **Recharts** (primary) + optional **visx** for custom viz | Declarative, composable, good defaults |
| Tables | **TanStack Table v8** | Headless, sorting/filtering/pagination/column control |
| Forms | **React Hook Form + Zod** | Type-safe validation, minimal re-renders |
| Animation | **Framer Motion** | Page transitions, list animations, micro-interactions |
| Icons | **lucide-react** | Clean, consistent, tree-shakeable |
| Date handling | **date-fns** | Lightweight, tree-shakeable |
| State (client/UI only) | **Zustand** (only if needed) | Lightweight UI state (sidebar, theme); server state stays in React Query |
| Notifications/toasts | **sonner** | Clean toasts for action feedback |
| Type generation | **supabase gen types typescript** | Generated DB types → end-to-end type safety |
| Testing | **Vitest** + **React Testing Library** + **Playwright** (e2e) | Unit, component, and end-to-end |
| Lint/format | **ESLint + Prettier** | Consistency |
| Env / secrets | **Vite env vars** (`VITE_*`) + `.env.local` (gitignored) | Standard |

> **Do NOT** put the Supabase **service role key** in the browser. See §4 (Security) for how privileged actions are handled instead.

---

## 2. Architecture & Code Quality Rules (non-negotiable)

These rules apply to **every phase**. Claude Code must follow them throughout.

### 2.1 Guiding principles
- **Clean Code**: small, single-purpose functions; meaningful names; no dead code; no magic numbers/strings (use named constants/enums).
- **SOLID**:
  - *Single Responsibility* — components render, hooks fetch, services talk to Supabase, utils transform. Never mix.
  - *Open/Closed* — extend via composition and props, not by editing shared components.
  - *Liskov / Interface Segregation* — narrow, purpose-specific interfaces (e.g. `UserRepository`, not a god "ApiService").
  - *Dependency Inversion* — components depend on hooks/service abstractions, never on `supabase` directly.
- **DRY** — shared UI (tables, filters, confirm dialogs, stat cards, charts) are reusable primitives.
- **Type safety** — no `any`. Use generated Supabase types + Zod schemas. Domain types live in one place.
- **Separation of layers** — see §2.2.

### 2.2 Layered architecture

```
UI (pages, feature components)
        │  depends on ↓
Hooks (React Query hooks: useUsers, useDeleteMatch, ...)
        │  depends on ↓
Services / Repositories (UsersRepository, MatchesRepository, ...)
        │  depends on ↓
Supabase client (single configured instance) + Edge Function calls
```

- **No component imports `supabase` directly.** Components call hooks; hooks call repositories; repositories own the Supabase queries. This is the single most important architectural rule (mirrors the Flutter app's own "no Supabase outside the data layer" rule).
- Repositories return **domain types**, not raw Postgres rows — map/normalize in the repository.
- Each repository method is small and named for its intent (`getUsersPage`, `banUser`, `voidMatch`).

### 2.3 Folder structure (feature-based)

```
src/
  app/                    # app shell, providers, router
    router.tsx
    providers.tsx         # QueryClient, ThemeProvider, Auth, Toaster
    layout/               # AppShell, Sidebar, Topbar, PageContainer
  core/
    supabase/
      client.ts           # single configured supabase instance
      types.generated.ts  # `supabase gen types` output
    auth/                 # admin auth context, guards, useAdmin()
    config/               # env, constants, route paths
    lib/                  # date, formatters, csv export, cn()
    ui/                   # shadcn components + shared primitives
      DataTable/          # reusable TanStack Table wrapper
      ConfirmDialog/      # destructive-action confirm
      StatCard/
      ChartCard/
      EmptyState/
      PageHeader/
      Filters/
  features/
    dashboard/            # analytics overview
      pages/
      components/
      hooks/
      api/                # repository for aggregate queries
    users/
      pages/  components/  hooks/  api/  schema.ts (zod)
    groups/               # same substructure
    matches/
    match-requests/
    notifications/
    seasons/              # phase 8 (optional)
    achievements/         # phase 8 (optional)
    audit-log/
  types/                  # shared domain types (mapped, not raw)
```

### 2.4 Conventions
- One component per file; colocate a component's styles/subcomponents in its folder.
- Hooks return `{ data, isLoading, isError, error, ... }` from React Query — never hand-roll loading state.
- All mutations invalidate the relevant query keys and show a success/error toast.
- All lists: server-side pagination (Supabase `.range()`), server-side search/filter where possible, debounced search inputs.
- Every destructive action goes through `ConfirmDialog` **and** writes to the audit log (§5.11).
- Loading = skeletons (not spinners) for content areas; disabled + spinner for buttons.
- Accessibility: Radix primitives, keyboard nav, focus management, ARIA labels.
- Errors: an `ErrorBoundary` per route + inline error states in data components.

---

## 3. Shared Database Schema (read-only reference)

The dashboard reads/writes the **same** Supabase database as the Flutter app. The schema below was **verified against the live database** (information_schema introspection). It is authoritative as of this writing, but still run `supabase gen types typescript` at project start to get exact generated types and catch any later drift.

### `users`
App profile, 1:1 with `auth.users`.
- `id` uuid NOT NULL (PK, = auth.users.id)
- `name` text NOT NULL
- `email` text NOT NULL
- `phone_number` text **nullable**
- `age` int **nullable**
- `profile_image` text nullable (storage URL)
- `created_at` timestamptz NOT NULL

### `groups`
Isolated competitive arenas.
- `id` uuid PK
- `name` text
- `invite_code` text unique (8-char)
- `created_by` uuid FK → users.id (nullable; legacy "Global Arena" has null)
- `is_public` boolean
- `max_members` int
- `description` text (nullable)
- `avatar_url` text (nullable)
- `created_at` timestamptz
- `archived_at` timestamptz (nullable; soft-delete)

### `group_members`
- `id` uuid PK
- `group_id` uuid FK → groups.id (ON DELETE CASCADE)
- `user_id` uuid FK → users.id (ON DELETE CASCADE)
- `role` text CHECK IN ('owner','admin','member')
- `joined_at` timestamptz
- UNIQUE (group_id, user_id)

### `matches`
Confirmed results (only written via the `approve_match_request` flow).
- `id` uuid PK
- `winner_id` uuid FK → users.id
- `loser_id` uuid FK → users.id
- `winner_score` int
- `loser_score` int
- `group_id` uuid FK → groups.id (nullable = legacy global)
- `match_request_id` uuid FK → match_requests.id (nullable)
- `season_id` uuid FK → seasons.id (nullable)
- `status` text **nullable** (app treats as 'completed','disputed','void'; legacy rows may be NULL = completed)
- `created_at` timestamptz NOT NULL

> **Helper view — `matches_with_names`** already exists in the DB: it exposes `id, winner_id, winner_name, loser_id, loser_name, winner_score, loser_score, created_at` (matches joined to `users` for display names). Use it for read-only match lists to avoid manual joins. Note it does **not** include `group_id`/`status`, so filter/manage against the base `matches` table; use the view only as a convenience for name-decorated reads.

### `match_requests`
Proposed results awaiting opponent confirmation. **Stores winner/loser directly**, not per-side scores.
- `id` uuid PK
- `group_id` uuid FK → groups.id
- `requester_id` uuid FK → users.id
- `opponent_id` uuid FK → users.id
- `winner_id` uuid FK → users.id
- `loser_id` uuid FK → users.id
- `winner_score` int
- `loser_score` int
- `status` text ('pending','accepted','rejected','expired','cancelled')
- `note` text (nullable)
- `match_id` uuid FK → matches.id (nullable; set on accept)
- `expires_at` timestamptz
- `created_at` timestamptz
- `responded_at` timestamptz (nullable)
- `responded_by` uuid (nullable)

### `user_notifications`
- `id` **int** (PK, serial)
- `user_id` uuid FK → users.id
- `notification_id` text (unique-ish app id)
- `title` text
- `message` text
- `type` text CHECK IN ('welcome','update','security','promotion','system','match_request','match_approved','match_rejected','group_invite','leaderboard_update')
- `is_read` boolean default false
- `created_at` timestamptz
- `data` jsonb (default '{}')
- `group_id` uuid (nullable)
- `match_request_id` uuid (nullable)

### `user_tokens`
FCM push tokens (one row per device token).
- `id` uuid NOT NULL (PK)
- `user_id` uuid NOT NULL
- `token` text NOT NULL
- `device_type` text nullable ('android' | 'ios')
- `last_active` timestamptz nullable
- `created_at` timestamptz nullable
- `updated_at` timestamptz nullable

### `seasons` (may be empty — Phase 8)
- `id` uuid NOT NULL (PK)
- `group_id` uuid NOT NULL
- `name` text NOT NULL
- `starts_at` timestamptz **nullable**
- `ends_at` timestamptz **nullable**
- `status` text **NOT NULL** — ⚠️ the season lifecycle is a `status` text column, **not** an `is_active` boolean. Confirm allowed values via the CHECK-constraint query in §4.6 before building season filters.
- `winner_id` uuid nullable
- `created_at` timestamptz NOT NULL

### `achievements` / `user_achievements` (may be empty — Phase 8)
- `achievements`: `id` uuid NOT NULL, `key` text NOT NULL, `title` text NOT NULL, `description` text nullable, `icon_url` text nullable. (No `created_at` column.)
- `user_achievements`: `id` uuid NOT NULL, `user_id` uuid NOT NULL, `achievement_id` uuid NOT NULL, `group_id` uuid nullable, `awarded_at` timestamptz NOT NULL. UNIQUE(user_id, achievement_id, group_id)

### Existing SQL functions (already deployed)
- `generate_invite_code()`, `is_group_member(...)`, `is_group_admin(...)`
- `join_group_by_invite_code(p_invite_code text)`
- `create_group(p_name, p_description, p_is_public, p_max_members)`
- `approve_match_request(p_request_id uuid)`
- `expire_match_requests()`
- notification triggers on `match_requests` and `group_members`

---

## 4. Supabase Setup & Security (do this before Phase 1)

This is the **most important setup section**. The dashboard must be secure: admins can do powerful things, so access must be tightly controlled, and the service role key must never reach the browser.

### 4.1 Security model overview

Two tiers of privilege:

1. **RLS-based admin access (browser, anon key)** — the admin logs into the dashboard with a normal Supabase Auth account that is flagged as an admin. New **admin RLS policies** grant that account broad SELECT/UPDATE/DELETE across tables. This covers the vast majority of dashboard operations (viewing everything, editing, soft-deleting, voiding matches, removing members, etc.). No service role key in the browser.

2. **Edge Functions (server, service role) for privileged operations** — a small set of operations must run server-side with the service role because they either touch `auth.users` (which RLS on public tables can't reach) or must run as atomic privileged transactions:
   - Deleting a user's **auth** account (not just the profile row).
   - Disabling/banning an auth user (`auth.admin.updateUserById` with `ban_duration`).
   - Any bulk destructive job you want rate-limited/logged centrally.

   These live in **Supabase Edge Functions** protected by an admin check (verify the caller's JWT belongs to an admin before doing anything).

> Rationale: keeping most work in RLS-gated browser queries keeps the app simple and real-time-friendly; pushing only the truly privileged/`auth`-touching actions to Edge Functions keeps the service role key server-side.

### 4.2 Create the admin flag

Add an `admin_users` table (allow-list) and an `is_admin()` helper. Run in the SQL editor:

```sql
-- Allow-list of admin accounts. Add rows manually for each admin.
create table if not exists admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  note text
);

-- SECURITY DEFINER so it can read admin_users regardless of that table's RLS.
create or replace function is_admin(uid uuid default auth.uid())
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from admin_users where user_id = uid);
$$;

grant execute on function is_admin(uuid) to authenticated;

-- Lock the admin_users table down: only admins can read it, nobody writes via API.
alter table admin_users enable row level security;
create policy admin_users_select on admin_users
  for select using (is_admin());
-- (no insert/update/delete policies → only service role / SQL editor can modify)
```

**Make your first admin** (replace the uuid with your own auth user id):
```sql
insert into admin_users (user_id, note) values ('<YOUR-AUTH-USER-UUID>', 'primary admin');
```

### 4.3 Admin RLS policies (grant dashboard read/write)

For each table the dashboard manages, add admin policies **in addition** to the existing app policies. Admin policies are additive (Postgres RLS is permissive/OR by default), so they don't break the mobile app.

> ⚠️ Apply these **carefully, one table at a time, and test the mobile app after each** to confirm nothing regressed. Order the rollout: start with read-only SELECT policies for all tables (safe), verify the dashboard can read everything, then add UPDATE/DELETE policies table by table.

```sql
-- Pattern, repeat per table. Example: users
create policy admin_all_users on users
  for all
  using (is_admin())
  with check (is_admin());

-- Repeat the same policy (renamed) for:
--   groups, group_members, matches, match_requests,
--   user_notifications, user_tokens, seasons,
--   achievements, user_achievements
-- e.g.:
create policy admin_all_groups          on groups            for all using (is_admin()) with check (is_admin());
create policy admin_all_group_members   on group_members     for all using (is_admin()) with check (is_admin());
create policy admin_all_matches         on matches           for all using (is_admin()) with check (is_admin());
create policy admin_all_match_requests  on match_requests    for all using (is_admin()) with check (is_admin());
create policy admin_all_notifications   on user_notifications for all using (is_admin()) with check (is_admin());
create policy admin_all_user_tokens     on user_tokens       for all using (is_admin()) with check (is_admin());
create policy admin_all_seasons         on seasons           for all using (is_admin()) with check (is_admin());
create policy admin_all_achievements    on achievements      for all using (is_admin()) with check (is_admin());
create policy admin_all_user_achv       on user_achievements for all using (is_admin()) with check (is_admin());
```

> **Note on `matches`:** the mobile app deliberately has **no client INSERT policy** on `matches` (inserts only happen via `approve_match_request`). The `matches` table may also have RLS not-yet-enabled (deferred for a soak period). Before adding the admin policy, check whether RLS is enabled on `matches` (query in §4.6). If RLS is **disabled** on a table, admin SELECT works already but so does anon — that's a separate hardening decision; for the dashboard, an admin DELETE/UPDATE policy only takes effect once RLS is enabled. The dashboard's delete/void of matches will work either way (RLS off = allowed; RLS on = allowed via admin policy).

### 4.4 Audit log table

Every destructive/mutating admin action is recorded here. Create it before Phase 1:

```sql
create table if not exists admin_audit_log (
  id bigserial primary key,
  actor_id uuid references auth.users(id),
  actor_email text,
  action text not null,          -- e.g. 'delete_match', 'ban_user', 'archive_group'
  target_table text,             -- e.g. 'matches'
  target_id text,                -- id of affected row (text to allow uuid or int)
  metadata jsonb default '{}',   -- before/after, reason, etc.
  created_at timestamptz default now()
);

alter table admin_audit_log enable row level security;

-- Admins can read the log and insert their own entries.
create policy audit_admin_select on admin_audit_log for select using (is_admin());
create policy audit_admin_insert on admin_audit_log for insert with check (is_admin() and actor_id = auth.uid());
-- No update/delete policies → the log is append-only.
```

The dashboard writes an audit row (via the repository) immediately after each successful mutation. Prefer a DB trigger or an Edge Function for the most sensitive actions so the log can't be skipped — but a repository-side insert is acceptable for v1.

### 4.5 Edge Functions for privileged/auth actions

Create these Supabase Edge Functions (Deno). Each one: (1) verifies the caller's JWT is an admin via `is_admin`, (2) uses the **service role** client to perform the action, (3) writes an audit row.

- **`admin-delete-user`** — input `{ user_id }`. Deletes the app profile + cascades, then `auth.admin.deleteUser(user_id)`. Guard: caller must be admin and cannot delete themselves.
- **`admin-ban-user`** — input `{ user_id, ban_duration }` (e.g. `"876000h"` for effectively permanent, or `"none"` to unban). Calls `auth.admin.updateUserById(user_id, { ban_duration })`.
- **`admin-broadcast-notification`** — input `{ user_ids | group_id | all, title, message, type }`. Inserts `user_notifications` rows (and optionally triggers the existing `send_notification` for push). Server-side so a huge broadcast isn't done from the browser.
- **`admin-recalculate`** *(optional)* — after voiding matches, if you cache any aggregates, recompute them.

Function skeleton (repeat the guard in each):

```ts
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

serve(async (req) => {
  // 1. Identify caller from their JWT.
  const authClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: req.headers.get("Authorization")! } } },
  );
  const { data: { user } } = await authClient.auth.getUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  // 2. Verify admin.
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: isAdmin } = await admin.rpc("is_admin", { uid: user.id });
  if (!isAdmin) return json({ error: "Forbidden" }, 403);

  // 3. Do the privileged work with `admin` (service role) …
  // 4. Insert an admin_audit_log row …

  return json({ ok: true }, 200);
});

function json(b: unknown, status: number) {
  return new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });
}
```

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are injected into Edge Functions automatically. Deploy with `supabase functions deploy admin-delete-user` etc.

### 4.6 Introspection queries (run first to verify schema)

```sql
-- Columns for every table the dashboard touches:
select table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in ('users','groups','group_members','matches','match_requests',
                     'user_notifications','user_tokens','seasons','achievements','user_achievements')
order by table_name, ordinal_position;

-- Is RLS enabled on each table?
select relname, relrowsecurity
from pg_class
where relname in ('users','groups','group_members','matches','match_requests',
                  'user_notifications','user_tokens','seasons','achievements','user_achievements');

-- Existing policies:
select tablename, policyname, cmd, qual, with_check
from pg_policies where schemaname = 'public' order by tablename;

-- Existing CHECK constraints (confirm status/type allowed values):
select conrelid::regclass as tbl, conname, pg_get_constraintdef(oid)
from pg_constraint where contype = 'c' and connamespace = 'public'::regnamespace;
```

### 4.7 Environment variables (dashboard)

`.env.local` (gitignored):
```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```
**Never** add the service role key here. Edge Function URLs are derived from `VITE_SUPABASE_URL`.

---

## 5. Feature Specification (what the dashboard does)

### 5.1 Auth & access
- Admin login page (email/password via Supabase Auth).
- After login, check `is_admin()` (RPC). If not admin → sign out + "not authorized" screen.
- Route guard: all dashboard routes require an authenticated admin; redirect to login otherwise.
- Session persistence + auto-refresh (supabase-js handles it); global sign-out.

### 5.2 App shell / layout
- Collapsible sidebar (Dashboard, Users, Groups, Matches, Match Requests, Notifications, Seasons, Achievements, Audit Log, Settings).
- Topbar: global search (command palette, ⌘K), theme toggle (dark default), admin avatar/menu (sign out).
- Responsive: sidebar collapses to icons / drawer on small screens.
- Page transitions (Framer Motion), skeleton loaders, toast notifications.

### 5.3 Dashboard / Analytics (overview)
KPI stat cards (with trend vs previous period):
- Total users / new users (7d, 30d)
- Total groups / active groups
- Total matches / matches this week
- Pending match requests (needs attention)
- Match integrity % (matches created via approval workflow vs total)
- Dispute rate (disputed / total matches)

Charts:
- **User growth** — cumulative + new-per-day line/area over time (range selector 7/30/90/all).
- **Matches per day** — bar/area, with status stacked (completed/disputed/void).
- **Match status breakdown** — donut (completed/disputed/void).
- **Match request funnel** — pending → accepted / rejected / expired / cancelled (funnel or stacked bar).
- **Most active groups** — horizontal bar (top N by match count).
- **Top players** — leaderboard-style list (by wins / points across all groups).
- **Group size distribution** — histogram of members per group.
- **Notification performance** — sent vs read rate over time; by type.
- **Activity heatmap** — matches by weekday × hour.

> Aggregations: prefer **Postgres RPC functions / SQL views** for heavy aggregates (accurate, fast) over pulling raw rows to the browser. Create read-only `SECURITY DEFINER` functions like `admin_stats_overview()`, `admin_matches_timeseries(range)`, etc., gated by `is_admin()`. This keeps the browser lean and the math correct.

### 5.4 Users management
- Paginated, searchable table: avatar, name, email, phone, age, #groups, #matches, wins/losses, created_at, status (active/banned).
- Filters: has groups, banned, joined date range; sort by any column.
- **User detail page**: profile, group memberships (with roles), full match history, notifications sent, FCM tokens, achievements. Mini stat cards (W/L, win rate, goals).
- Actions:
  - Edit profile fields (name/phone/age) — RLS update.
  - **Ban / unban** (Edge Function `admin-ban-user`).
  - **Delete user** (Edge Function `admin-delete-user`) — confirm with typed confirmation; warns about cascade (memberships, requests). Matches reference user via FK — decide policy: block delete if they have matches, or anonymize. Document the chosen behavior.
  - Remove from a specific group.
  - Send a direct notification.
- CSV export of the filtered list.

### 5.5 Groups management
- Table: avatar, name, invite code, owner, #members, #matches, public/private, created_at, archived?.
- Filters: public/private, archived/active, size ranges; search by name/invite code.
- **Group detail**: members list (role, joined), leaderboard preview, match history, seasons.
- Actions:
  - Edit name/description/max_members/public flag.
  - **Archive / unarchive** (set `archived_at`).
  - **Delete group** (cascades members; confirm). Decide match handling (matches have `group_id` FK — nullable; document whether delete nulls them or is blocked).
  - Add/remove members; change member role (owner/admin/member); **reassign ownership**.
  - Regenerate invite code.

### 5.6 Matches management
- Table: date, group, winner (name+score), loser (name+score), status, source (via request? id link).
- Filters: group, status (completed/disputed/void), player, date range; sort by date/score.
- **Match detail**: full record, linked match_request, both players' context.
- Actions:
  - **Void** a match (`status = 'void'`) — excluded from leaderboards; confirm + reason (stored in audit metadata).
  - **Mark disputed / resolve dispute** (disputed → completed or void).
  - **Delete** a match (hard delete; confirm strongly — prefer void over delete; document guidance).
  - Edit scores *(discouraged; if allowed, log before/after in audit)*.

### 5.7 Match requests monitoring
- Table: created, group, requester, opponent, claimed result, status, expires_at, responded.
- Filters: status, group, overdue (past expires_at but still pending), date range.
- Actions:
  - **Force expire** stale pending requests (or trigger `expire_match_requests()` RPC).
  - **Delete** a spam/erroneous request.
  - View the resulting match if accepted.
- Small "stuck requests" widget (pending past expiry) surfaced on the dashboard.

### 5.8 Notifications management
- Table of `user_notifications`: user, type, title, read?, created_at.
- Filters: type, read/unread, user, date range.
- **Broadcast composer**: send a notification to (a) all users, (b) a group's members, or (c) a selected set — via `admin-broadcast-notification` Edge Function. Type selector limited to the allowed CHECK values. Optional push delivery toggle.
- Delivery/read analytics (also on the dashboard).

### 5.9 Seasons (Phase 8, optional — only if `seasons` is in use)
- List/CRUD seasons per group; start/end/activate; view season leaderboard snapshot; declare winner.

### 5.10 Achievements (Phase 8, optional)
- Manage the achievement catalog (key/title/description/icon); view awards per user; manually grant/revoke.

### 5.11 Audit log
- Read-only, filterable table of `admin_audit_log`: actor, action, target, timestamp, metadata (expand to see before/after).
- Filters: actor, action type, table, date range. CSV export.

### 5.12 Settings
- Manage admin allow-list (list `admin_users`; add/remove admins — **via an Edge Function**, since `admin_users` has no API write policy).
- Dashboard preferences (theme, default page size, default date range).

---

## 6. UI/UX & Design Direction

- **Quality bar**: premium SaaS admin console (Linear, Vercel, Supabase, Retool-done-well). Not a generic template.
- **Dark mode first**, light mode fully supported (shadcn/Tailwind theming with CSS variables). Reuse the app's brand green (`#409B69`) as the primary accent so the dashboard feels related to the mobile app.
- **Layout**: fixed sidebar + top bar + scrollable content; generous spacing; card-based sections; consistent page headers (title, breadcrumb, primary action).
- **Data density done well**: compact tables with good typography, zebra-free but clear row separation, sticky headers, column visibility toggles, sortable headers, inline status badges (color-coded: completed=green, disputed=amber, void=grey, pending=blue, rejected/expired=red).
- **Animation (Framer Motion), professional not flashy**:
  - Page/route transitions (subtle fade/slide).
  - List/table row stagger on load.
  - Number count-up on KPI cards.
  - Chart entrance animations (Recharts built-ins) + animated tooltips.
  - Modal/drawer spring transitions.
  - Skeleton shimmer while loading.
  - Micro-interactions on hover/press.
- **Empty states**: illustrated, with a clear "why" and a next action.
- **Destructive actions**: red, always behind a `ConfirmDialog` (typed confirmation for the most dangerous, e.g. delete user).
- **Feedback**: optimistic updates where safe; toasts for every mutation; inline validation on forms.
- **Responsive**: usable down to tablet; graceful mobile fallback (dashboard is desktop-primary but shouldn't break on phones).
- **Accessibility**: keyboard-navigable, focus rings, ARIA, sufficient contrast in both themes.

---

## 7. Phased Build Plan

Each phase is independently shippable and **must be verified before moving on**. After each phase: run typecheck + lint + tests, and manually exercise the feature against real Supabase data. Do not start a phase until the previous one is green.

### Phase 0 — Foundation & tooling
**Goal:** a running, typed, themed empty shell wired to Supabase.
- Scaffold Vite + React + TS; add Tailwind + shadcn/ui; ESLint/Prettier; Vitest.
- Configure `supabase-js` client (`core/supabase/client.ts`) from env vars.
- Run `supabase gen types` → `types.generated.ts`.
- Set up React Query provider, Router, ThemeProvider (dark default), Toaster.
- Build the app shell: Sidebar + Topbar + PageContainer + routing skeleton (empty pages).
- **Verify:** app boots, dark/light toggle works, navigation renders, `supabase` connects (a trivial authed ping), typecheck/lint clean.

### Phase 1 — Admin auth, RLS, audit foundation
**Goal:** only admins can enter; DB is prepared.
- Run §4.2 (`admin_users` + `is_admin`), §4.4 (`admin_audit_log`), and the **read-only** SELECT admin policies from §4.3 for all tables. Run §4.6 introspection first and reconcile the schema doc.
- Build login page, auth context, `useAdmin()`, route guards, "not authorized" screen, sign-out.
- Add the reusable `ConfirmDialog`, `PageHeader`, `EmptyState`, `StatCard`, and the `DataTable` wrapper (headless TanStack Table + pagination + sort + column visibility + search slot).
- Add an audit-log repository + a `logAdminAction()` helper.
- **Verify:** non-admin is rejected; admin can log in and see the shell; a manual test row confirms audit insert works; the `DataTable` renders a sample dataset with sort/paginate.

### Phase 2 — Users management
- Users repository (paged list w/ search/filter, detail, counts via RPC/aggregate).
- Users table page + filters + CSV export; user detail page (profile, groups, matches, tokens).
- Add UPDATE admin policy for `users`; edit-profile form (RHF + Zod).
- Ban/unban + delete via Edge Functions (`admin-ban-user`, `admin-delete-user`) — deploy them this phase; wire audit logging.
- **Verify:** list paginates/searches against real data; edit persists; ban toggles the auth user (confirm in Supabase Auth panel); delete removes profile + auth user; every action shows a toast and writes an audit row.

### Phase 3 — Groups management
- Add UPDATE/DELETE admin policies for `groups` and `group_members`.
- Groups repository + table + detail (members, leaderboard preview, matches).
- Actions: edit, archive/unarchive, delete, add/remove member, change role, reassign owner, regenerate invite code.
- **Verify:** archive hides from mobile app's active lists; member/role changes reflect in the app; deletion cascades correctly; document + confirm the match `group_id` behavior on group delete.

### Phase 4 — Matches & match requests
- Add UPDATE/DELETE admin policies for `matches` and `match_requests` (mind the `matches` RLS-enabled check from §4.3).
- Matches repository + table + detail; void / dispute-resolve / delete actions with reasons → audit.
- Match requests repository + table + detail; force-expire (single + bulk via `expire_match_requests()` RPC) + delete.
- "Stuck requests" dashboard widget.
- **Verify:** voiding a match removes it from the mobile leaderboard (cross-check in the app); force-expire flips status + fires the app's expiry notification; deletes are logged.

### Phase 5 — Analytics dashboard
- Create the `SECURITY DEFINER` aggregate RPCs/views (`admin_stats_overview`, timeseries, funnel, top groups/players, distributions, heatmap), each gated by `is_admin()`.
- Build KPI cards (count-up animation, trend deltas) and all charts (Recharts) with range selectors, loading skeletons, empty states.
- **Verify:** numbers reconcile against manual SQL counts; charts render for real data; range selectors work; performance is acceptable (aggregates in SQL, not client).

### Phase 6 — Notifications management
- Notifications repository + table + filters.
- Broadcast composer + `admin-broadcast-notification` Edge Function (all / group / selected users; type-safe; optional push).
- Delivery/read analytics tie-in on the dashboard.
- **Verify:** a test broadcast inserts rows for the right recipients (and, if enabled, delivers push); read-rate stats update.

### Phase 7 — Audit log, settings, polish
- Audit log page (filter/search/export).
- Settings: admin allow-list management (via Edge Function), dashboard prefs.
- Global command palette (⌘K) for quick navigation/search across entities.
- Animation & polish pass: page transitions, table stagger, chart entrances, empty-state illustrations, responsive review, a11y audit.
- **Verify:** full click-through of every destructive action confirms it's logged; settings changes persist; keyboard nav works end-to-end; Lighthouse/a11y pass.

### Phase 8 — Seasons & achievements (optional)
- Only if those tables are in active use. Season CRUD + leaderboard snapshots; achievement catalog + grant/revoke.
- **Verify:** against real season/achievement data if present.

---

## 8. Testing Strategy

- **Unit (Vitest):** repositories (mock supabase client), formatters, aggregation mappers, Zod schemas.
- **Component (RTL):** DataTable behaviors (sort/paginate/filter), ConfirmDialog gating, forms validation, chart cards render with data/empty/loading.
- **Integration:** hooks against a test Supabase project (or MSW-mocked) — list → mutate → invalidate flows.
- **E2E (Playwright):** admin login → each critical destructive flow (ban user, void match, delete group) with a **dedicated staging Supabase project + seeded data**. Never run destructive e2e against production.
- **Per-phase gate:** `tsc --noEmit`, ESLint, unit/component tests all green + a manual smoke test against real data before advancing.
- **RLS safety test:** after each policy rollout, log in to the **mobile app** with a normal user and confirm nothing broke (the additive admin policies must not change normal-user behavior).

---

## 9. Risks & Guardrails

| Risk | Mitigation |
|---|---|
| Service role key leaking to browser | It never leaves Edge Functions; browser uses anon key + RLS only. |
| Accidental mass deletion | ConfirmDialog + typed confirmation on the worst actions; prefer soft-delete/void/archive; audit log everything; destructive e2e only on staging. |
| Admin RLS policies breaking the mobile app | Policies are additive; roll out one table at a time; re-test the app after each; start SELECT-only. |
| `matches` RLS not yet enabled | Check RLS state (§4.6) before relying on admin policies; document current state; coordinate with the app's soak-period plan. |
| Deleting a user with existing matches (FK) | Decide + document: block, anonymize, or cascade-with-void. Implement explicitly, don't rely on DB default. |
| Heavy analytics pulling raw rows | Do aggregation in SQL (SECURITY DEFINER RPCs/views), not in the browser. |
| Schema drift vs this doc | Regenerate types + run introspection (§4.6) at the start; treat generated types as the source of truth. |

---

## 10. First Actions Checklist (for whoever builds this)

1. Create the new project repo; scaffold Phase 0 stack.
2. In Supabase SQL editor: run §4.6 introspection, reconcile schema, then §4.2 / §4.4 / read-only policies from §4.3.
3. Insert yourself into `admin_users`.
4. `supabase gen types typescript --project-id <id> > src/core/supabase/types.generated.ts`.
5. Build Phase 0 shell, verify Supabase connectivity + admin login (Phase 1).
6. Proceed phase by phase; **do not skip the per-phase verification gates**.
7. Keep every destructive action behind confirm + audit from day one.

---

*End of plan.*
