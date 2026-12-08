# design-lock assets

Two example files. JSON has no comments, so they are explained here. Copy, rename (drop `.example`), edit.

## design-lock.example.json  (read by capture_structure.mjs and route_components.py)
- `baseURL`: where the running app is served (capture only).
- `viewports`, `themes`: every route is shot at each viewport x theme. Keep the same list for design and head.
- `storageState`: Playwright sign-in state file (path relative to this config). `initScript`: JS run before each page
  (e.g. put a token in localStorage). A missing file is a FAIL, never skipped.
- `aliases`: import aliases for route_components.py. Leave out to read `paths` from tsconfig/jsconfig.
- `routes[]`: `route` (path), `name` (file stem, optional), `waitFor` (selector, or milliseconds),
  `steps` (`{goto}`, `{click}`, `{fill, value}`, `{wait: ms|selector}`) to open a sheet or tab before the shot.
  `entry` (a source file) is only for route_components.py on stacks that are not the Next app router
  (app/**/page.* is found by itself). Routes without `entry` are ignored there.

## design-changes.example.json  (the ledger: the ONLY allowed differences from the design)
- `route` + `part` say what may differ. `part` matches a component file name or folder (route_components),
  or a node's data-part / label / class / tag (compare_structure). `"*"` means the whole route; a route may end in `/*`.
- `kind: "owner-change"`: the owner asked for it. Needs `owner_words` (exact quote, 8+ characters) and `date`.
- `kind: "undrawn"`: the design part cannot be built yet. Needs `restoring_task`, `reason`, and `unblock_check`,
  a shell command that exits 0 once the blocker is gone. When it exits 0 the entry is STALE and check_ledger fails:
  draw it. The count of standing "undrawn" entries goes on the owner's page.

Run order: check_ledger.py, route_components.py (static), capture_structure.mjs twice (design build, head build),
compare_structure.py. Exit 0 ok, 1 findings, 2 broken input.

route_components.py counts only the render chain (entry, JSX components, barrel files); components reachable only
through a lib/data file are "via lib (info)" and never fail. `--through-lib` follows everything, `--verbose` lists all.
