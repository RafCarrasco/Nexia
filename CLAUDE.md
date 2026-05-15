# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Nexia is a SaaS approval workflow for Brazilian back-office firms (the reference customer is Lighthouse) that manage Accounts Payable on behalf of multiple foreign client companies. Internal team drafts grouped payment requests, attaches supporting documents, and sends clients a magic link to approve/question/reject each line item. The system replaces a legacy Excel-master + email + OneDrive workflow.

The full product brief lives in [lighthouse_ap_workflow_project_context_v2.md](lighthouse_ap_workflow_project_context_v2.md) — read it when a task touches product scope, status semantics, or the client-portal experience. The load-bearing decisions from that brief are inlined below.

## Commands

```bash
npm install        # first time
npm run dev        # start Next.js dev server on :3000
npm run build      # production build
npm run start      # run production build
npm run lint       # next lint (eslint-config-next)
```

No test framework is configured. There is no typecheck script — rely on `npm run build` (Next.js runs `tsc`) or `npx tsc --noEmit`.

### Database

Schema lives in [src/lib/database.sql](src/lib/database.sql) and must be executed manually in the Supabase SQL Editor — there is no migration tooling. After schema changes, update that file and re-apply; also update matching types in [src/types/index.ts](src/types/index.ts).

### Environment

Required vars (see [.env.example](.env.example)):
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — public, used by browser/server/middleware clients
- `SUPABASE_SERVICE_ROLE_KEY` — server-only, never import into a client component
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL` — optional; when absent, API handlers return the magic link in the response instead of emailing it (MVP behavior)
- `NEXT_PUBLIC_APP_URL` — used to build the magic-link URL sent to clients

## Product guardrails

These are product-level rules from the brief that change how code should be written. Don't silently violate them — flag to the user instead.

- **`ApprovalRequest` is the aggregate, `PaymentItem` is the child.** Real-world communication is always a grouped package of items, not an isolated payment. Model new features as operations on the request (with item-level drill-down), not as flat item lists that happen to share a client.
- **Request-level + item-level status coexist.** A request can be `partially_approved` while its items have mixed individual statuses — this is expected and both levels must stay queryable. Don't collapse to one.
- **OneDrive stays the filing cabinet; Nexia is the brain.** Documents live in OneDrive; the schema stores only `document_url` + `document_name` links. Don't add upload/storage features — integration is link-based (eventually Microsoft Graph on the roadmap).
- **Client portal hides internal state.** At `/client/approve/[token]`, never render: internal assignee, internal queue statuses (`awaiting_docs`, `pending_review`, `awaiting_bank`, `scheduled`, etc.), internal notes, folder structures, or anything under `profiles`. Client sees client-facing fields only: vendor, description, amount, due date, client-visible document link, per-item Approve/Question/(Reject) action.
- **MVP scope discipline.** Do not add banking integration, payment release automation, accounting/reconciliation, BI dashboards, procurement, contract management, or advanced permission logic without explicit ask. These are explicitly deferred.
- **Email is notification only.** System is the source of truth for approval history and status — avoid adding code that treats an email body as a record-of-decision.

## Architecture

### Two audiences, one Next.js app

The routing is split by authentication model — keep them separate when adding features:

- **Internal team (authenticated)**: `/dashboard/**`, `/clients/**`, `/approvals/**`. Protected by [src/middleware.ts](src/middleware.ts) which delegates to [updateSession in src/lib/supabase/middleware.ts](src/lib/supabase/middleware.ts) — any unauthenticated request outside `/auth`, `/client`, or `/api` is redirected to `/auth/login`.
- **External client (unauthenticated, magic link)**: `/client/approve/[token]` plus `POST /api/client/[token]/submit`. These routes MUST stay out of the auth redirect and must validate the token server-side via the `get_request_by_token` SQL function (SECURITY DEFINER, only returns rows where the token is unexpired and status is `sent_for_approval` or `questioned`).

Magic-link generation happens in `POST /api/requests/[id]/send`: it writes `magic_token` + `magic_token_expires_at` (14 days) onto `approval_requests` and optionally dispatches via Resend.

### Multi-tenancy is enforced in Postgres, not in app code

Every tenant-scoped table (`profiles`, `clients`, `approval_requests`, `payment_items`) has an RLS policy of the form:

```sql
tenant_id = (select tenant_id from profiles where id = auth.uid())
```

This means queries made with the user's session-bound Supabase client are automatically filtered — **do not** add `.eq("tenant_id", ...)` filters in application code on top of that; it's redundant and can mask RLS misconfigurations. Conversely, any code path that needs to bypass tenant isolation (cross-tenant admin tasks, the magic-link flow for unauthenticated clients) must use the service-role key server-side, and should be treated as privileged.

### Three Supabase clients — pick the right one

- [src/lib/supabase/client.ts](src/lib/supabase/client.ts) — `createBrowserClient`, for React Client Components.
- [src/lib/supabase/server.ts](src/lib/supabase/server.ts) — `createServerClient` wired to Next's `cookies()`, for Server Components and Route Handlers.
- [src/lib/supabase/middleware.ts](src/lib/supabase/middleware.ts) — variant that reads/writes cookies on the `NextRequest`/`NextResponse` pair; only used by [src/middleware.ts](src/middleware.ts) for session refresh.

All three use the anon key. The service-role key should be used only in dedicated server-side code (magic-link issuance, bypassing RLS) and never imported into a client bundle.

### Status machines drive the UI

Two enums in [src/types/index.ts](src/types/index.ts) — `PaymentItemStatus` (10 states) and `RequestStatus` (6 states) — are the source of truth for both DB `check` constraints and UI rendering via `PAYMENT_STATUS_CONFIG` / `REQUEST_STATUS_CONFIG` in [src/lib/utils.ts](src/lib/utils.ts). When adding a status: update the SQL `check` constraint, the TS union, and the config map together, otherwise the UI will render the raw key or the DB will reject the write.

The implemented status set is a deliberate subset of the brief's full recommendation (§12 of the product doc). Notably absent today: `viewed`, `rejected`, `in_progress`, `cancelled` at the request level, and `rejected` / `ready_to_schedule` at the item level. If a task calls for adding any of them, update all three layers in one change.

### Internal UI is table-first

The operational UI is built around tables (not cards/dashboards) because it maps to how the team reads the current Excel. Expect columns like Company, Due Date, Vendor, Description, Amount, Status, Assigned To, Document, Last Update, and eventually batch actions (bulk status, bulk assign, group-into-request, export). Lean on this pattern when adding internal views; save visual density for the client portal.

### Locale

UI strings, currency (`formatCurrency` defaults to BRL via `Intl.NumberFormat("pt-BR")`), and dates (`date-fns` with `ptBR` locale) are Portuguese-first. Bilingual PT/EN for the client portal is on the roadmap but not implemented — keep new user-facing strings in PT.

### Path alias

`@/*` → `./src/*` (see [tsconfig.json](tsconfig.json)). Prefer `@/lib/...`, `@/components/...` over relative imports across the `src/` boundary.
