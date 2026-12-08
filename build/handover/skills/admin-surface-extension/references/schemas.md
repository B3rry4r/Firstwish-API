# Pipeline artifact schemas (brownfield admin)

## scan-map.json, fragments, dep-graph.json, status.json (Phase 2 and 4, short form)

```json
{
  "scan-map": {"framework": "nextjs", "dataLayer": ["src/lib/api/"], "screens": [{"id": "users-table", "uiFiles": ["..."], "dataFiles": ["..."], "dataProvenance": "repository-direct | inline | mixed | static"}], "stubSignals": [{"file": "...", "line": 0, "evidence": "..."}], "designSources": ["..."]},
  "fragments/<screen>.json": {"screenId": "users-table", "reads": [{"entity": "User", "fields": [{"name": "email", "type": "string", "nullable": false}]}], "actions": [{"name": "suspend", "payload": {}}], "authContext": "...", "uiStatesHandled": [{"state": "empty", "entersWhen": "...", "reachable": "yes | no"}], "surfaces": [{"id": "...", "liveness": "wired | mock-fixture | placeholder | dead-control | static", "evidence": "file:line"}]},
  "dep-graph.json": {"resources": {"AdminAuditLog": {"dependsOn": ["AdminUserView"]}}, "waves": [["AdminUserView"], ["AdminAuditLog"]]},
  "status.json": {"phase": "6", "wave": 2, "completedAgents": [], "failedAgents": []}
}
```

Below are the brownfield-specific artifacts.

## protected-registry.json (Phase 1: FROZEN, READ-ONLY everywhere)

```json
{
  "frozenAt": "ISO timestamp",
  "frameworkProfile": {
    "framework": "nestjs | laravel | express | django | rails | other",
    "version": "as detected",
    "language": "typescript | php | python | ...",
    "layout": "how modules/features are organized, with example paths",
    "orm": {"name": "prisma | typeorm | eloquent | ...", "migrationTool": "..."},
    "validation": "how request validation is done, with an example file",
    "authIdiom": "how auth checks are declared/applied, with example files",
    "errorShape": "how errors are produced, with the producing file",
    "testing": {"runner": "...", "location": "...", "style": "one-line description"},
    "evidence": ["files proving each claim"]
  },
  "identityFormats": [
    {
      "table": "Business",
      "column": "phone",
      "shapes": {"+234XXXXXXXXXX": 812, "0XXXXXXXXXX": 47},
      "mixedFormat": true,
      "note": "measured from live data, NOT from the schema or validators. mixedFormat: true ⇒ every admin lookup on this column must match all shapes; normalizing is forbidden (protected surface)."
    }
  ],
  "endpoints": [
    {
      "method": "GET",
      "path": "/debts/:id",
      "guards": ["JwtAuthGuard"],
      "roles": ["owner", "staff"],
      "scope": "self | own-records | cross-user",
      "request": {"params": [{"name": "id", "type": "string"}], "body": []},
      "response": {"fields": [{"name": "amount", "type": "number", "nullable": false}]},
      "uncertain": []
    }
  ],
  "schema": [
    {
      "entity": "User",
      "table": "users",
      "columns": [{"name": "email", "type": "string", "nullable": false, "unique": true}],
      "relations": [{"to": "Debt", "kind": "1:N"}],
      "deleteSemantics": "soft (deletedAt) | hard | archive-flag"
    }
  ],
  "auth": {
    "mode": "local | sso",
    "sso": {
      "identityBackend": "<identity service> (external, PROTECTED; never called or modified)",
      "validationFiles": ["src/auth/sso.strategy.ts", "src/auth/jwt.guard.ts"],
      "expectedClaims": {"iss": "...", "aud": "...", "roleClaim": "..."}
    }
  },
  "sideEffects": [
    {"trigger": "POST /debts", "effect": "push notification to customer", "location": "src/notifications/..."}
  ]
}
```

## triage.json (Phase 3)

```json
{
  "needs": [
    {
      "id": "need-042",
      "fromScreens": ["users-table"],
      "summary": "list all users with status filters",
      "classification": "EXTEND",
      "evidence": "GET /users/me exists but is self-scoped; cross-user list requires new admin endpoint",
      "targetResource": "User"
    },
    {
      "id": "need-051",
      "fromScreens": ["gift-campaigns"],
      "classification": "ORPHAN",
      "evidence": "no backend entity or app feature relates to gift campaigns",
      "recommendation": "deprecate"
    }
  ],
  "gaps": [
    {
      "id": "gap-003",
      "backendSurface": ["POST /reports", "POST /users/:id/block"],
      "summary": "app ships content report + user block (App Store requirement); no dashboard screen consumes them",
      "priorityFlag": "moderation-shaped",
      "recommendation": "add-to-scope: admin moderation review queue"
    }
  ],
  "surfaces": [
    {
      "id": "surf-017",
      "screenId": "analytics",
      "surface": "revenue line chart",
      "liveness": "placeholder",
      "evidence": "src/pages/Analytics.tsx:88, renders literal '[ Line Chart Visualization ]'",
      "recommendation": "WIRE (registry has /admin/insights) | HONEST-EMPTY | CUT"
    },
    {
      "id": "surf-021",
      "screenId": "shell-header",
      "surface": "global search input",
      "liveness": "dead-control",
      "evidence": "src/components/Header.tsx:31, input with no handler or state",
      "recommendation": "CUT"
    }
  ]
}
```

## defect-handoff.md (Phase 3 output: addressed to the UI-generation pipeline)

Per finding: screen, kind (`hardcoded-hex | fixed-px-layout | reference-divergence | other`), file+line evidence, and the reference it violates. Header carries the human ruling: `blocks-ship` or `ship-with-known-defects`.

## rulings.json (Phase 3.5: human decisions, required before Phase 4)

```json
{
  "orphans": [{"needId": "need-051", "ruling": "deprecate | greenlight", "note": "out of scope, remove screen", "words": "the owner's exact words", "by": "who", "at": "date", "covers": "what it covers and does not", "executedIn": "phase or wave that carries it out"}],
  "gaps": [{"gapId": "gap-003", "ruling": "add-to-scope | ignore", "note": "build moderation queue screen + endpoints", "words": "...", "by": "...", "at": "...", "executedIn": "..."}],
  "surfaces": [{"surfaceId": "surf-017", "ruling": "WIRE | HONEST-EMPTY | CUT", "note": "wire to /admin/insights", "words": "...", "by": "...", "at": "...", "executedIn": "..."}],
  "defectHandoff": {"ruling": "blocks-ship | ship-with-known-defects", "words": "...", "by": "...", "at": "..."}
}
```

A phrase that reads two ways is asked, not chosen. Present open rulings as a one-page board with one-word answers. HONEST-EMPTY applies only to a surface whose task is built and has no data yet.

## admin-registry.json (Phase 4: FROZEN after approval)

Canonical resources, endpoints and DTO shapes, frozen on approval, with per-endpoint additions:

```json
{
  "resources": [
    {
      "name": "AdminUserView",
      "basedOn": "User",
      "triageClass": "EXTEND",
      "endpoints": [
        {
          "method": "GET",
          "path": "/admin/users",
          "adminRoles": ["superadmin", "support"],
          "response": {"shape": "Paged<AdminUserView>"},
          "readsExisting": ["users"],
          "writesExisting": [],
          "newTables": []
        }
      ]
    }
  ],
  "adminAuth": {"jwtEnvVar": "ADMIN_JWT_SECRET", "iss": "app-admin", "aud": "admin-dashboard", "roles": ["superadmin", "support", "moderator"]}
}
```

## deprecation-report.md (Phase 7 output)

Per deprecated screen: ruling reference, files removed, nav/route entries removed, shared components verified untouched, git recovery note.
