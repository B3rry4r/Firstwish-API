# Admin conventions (Phase 0 prefill, framework-aware)

Rule zero: **the live backend's `frameworkProfile` decides all technical conventions.** This file only holds the decisions that are genuinely new (admin-specific) and therefore user questions in Phase 0. Anything the live codebase already answers (framework, ORM, validation, error shape, test style) is inherited, never asked, never overridden.

## Admin identity (defaults to confirm)

- **Separate `AdminUser` model** in the sub-app backend. Never a role on the user table when SSO is in play; user identity belongs to the identity backend; admin identity belongs to this sub-app.
- **Local credential login** at `POST /admin/auth/login` (email + password hash using the framework's standard hashing) + refresh + me. Optional TOTP 2FA if the user wants it; ask.
- **Distinct token config**: own secret env var (e.g. `ADMIN_JWT_SECRET`), own `iss` (e.g. `<app>-admin`) and `aud` (e.g. `admin-dashboard`). The separation is what makes cross-rejection testable: admin tokens fail user checks and vice versa by construction, not by convention.
- **Admin sub-roles**: propose `superadmin`, `support`, `moderator`; trim or extend with the user. >1 role ⇒ a role matrix table in conventions.md (which admin role can hit which endpoint class).

## SSO topology notes (when auth.mode = sso)

- The identity backend (e.g. a unified SSO/identity service) is **out of bounds entirely**: never called, never modified, never mimicked. Admin auth is fully local to the sub-app backend.
- The sub-app's SSO validation middleware/guard files (recorded in the protected registry) are protected surface, the admin auth check is new code beside them, not a modification of them.
- If the user asks for "admins log in with their SSO account": push back once with the tradeoff (couples admin access to the identity backend's availability and claim design, and puts admin authorization decisions outside this codebase), then honor their call; if they insist, the admin auth agent's fence changes to "validate SSO token AND require membership in the local AdminUser table" (SSO authenticates, local table authorizes). The local table remains mandatory either way.

## Namespace & placement

- Route prefix: `/admin/*` (confirm).
- Code placement: per `frameworkProfile.layout`, e.g. `src/admin/<resource>/` in a NestJS-style layout, `app/Admin/` + a prefixed route group in a Laravel-style layout, an `admin` router module in an Express-style layout. The Phase 1 agent proposes the exact placement in its report; the user confirms in Phase 0 review.

## Admin data conventions

- **Admin view DTOs/serializers**: always distinct from app response shapes, named `Admin<Entity>View` (or the framework's serializer equivalent), even on full field overlap. Existing shapes are never widened.
- **Pagination**: dashboard tables default to offset/paged (`?page=&limit=`, response `{ data, page, total }`) regardless of the app's convention; admin endpoints own their convention; the existing one is never bent. Confirm with the user.
- **Delete semantics**: per entity, mirror what the protected registry records (soft vs hard vs archive). Admin never introduces a harder delete than the app uses without an explicit human ruling.
- **Audit trail**: recommend (ask) a `admin_audit_log` NEW table (admin actor, action, target entity/id, timestamp, diff), written by admin write endpoints. Cheap now, painful to retrofit.

## Deprecation policy (confirmed default)

Orphans ruled `deprecate` are hidden/removed from the dashboard by the pruning agent (screen files, nav entries, routes), with a `deprecation-report.md` and full git recoverability. Shared components are only removed after import verification shows no surviving screen uses them.
