# Job Application Tracker

A local-only, self-starting job application tracker. Single Go binary embeds
a built TypeScript/React frontend and talks to a single SQLite file. No
terminal, no Docker, no external services — double-click the binary, browser
opens, data persists in one `.db` file.

**Full specification:** `job-tracker-spec.md` at the repo root is the source
of truth for the data model, API, feature list, and build order. Read the
relevant section before starting any milestone. Don't invent fields,
endpoints, or behavior that aren't in the spec — if something's ambiguous,
ask rather than assume.

## Architecture

- `backend/` — Go API, SQLite via a **pure-Go driver** (no CGO), migrations
  in `backend/db/migrations/`
- `frontend/` — Vite + React + TypeScript, built to `frontend/dist`
- `//go:embed` bakes `frontend/dist` into the Go binary at compile time
- `build.sh` — builds frontend, then compiles the Go binary with it embedded
- Data lives in an OS-specific app-support directory (see spec §8), **not**
  inside the repo

## Commands

- `./build.sh` — full build, output at `dist/job-tracker`
- `./dist/job-tracker` — run the compiled binary
- `cd backend && go run .` — run backend alone against `localhost:8090` for
  fast iteration (frontend won't be embedded in this mode)
- `cd frontend && npm run dev` — frontend dev server, proxy API calls to the
  running backend
- `cd backend && go test ./...` — backend tests
- `cd frontend && npm run build` — must succeed before any embed-related
  change is considered done

## Conventions

- Go: `gofmt` before committing; handlers return errors via a shared JSON
  error helper, not ad hoc `http.Error` calls
- SQLite: WAL mode enabled (`PRAGMA journal_mode=WAL;`); never hand-edit a
  migration that's already been applied — add a new numbered migration
  instead
- TypeScript: strict mode, no `any`; Tailwind for styling, no ad hoc CSS files
- No new runtime dependency may require a network connection or an external
  service (no Postgres, no cloud APIs, no telemetry) — this must keep
  working fully offline

## Milestone workflow

Work through `job-tracker-spec.md` §12 in order. For each milestone:

1. Plan mode first — don't implement until the plan's been reviewed
2. Implement
3. Use the `build-verifier` subagent to build and smoke-test
4. Use the `spec-reviewer` subagent to check the change against
   `job-tracker-spec.md`
5. Fix anything either one flags, repeat steps 3–4 until clean
6. Use `ship` to commit, one commit per milestone, descriptive message

## Non-goals (v1)

No auth, no multi-user, no cloud sync, no file attachments, no reminders.
Full list in spec §3 and §11 — don't build ahead of these without asking.

## Gotchas

- `//go:embed` can't reach outside its own module, and `backend/` is its own
  Go module (`backend/go.mod`) while `frontend/dist` is a sibling directory —
  Go rejects `..` in embed patterns and won't follow a symlink either. So the
  embed actually targets a gitignored `backend/webdist/` copy of
  `frontend/dist`, built behind a `//go:build embedfrontend` tag
  (`backend/frontend_prod.go`) so plain `go build`/`go test`/`go run .` (no
  tags) stay unaffected for fast backend-only iteration
  (`backend/frontend_dev.go` stubs it out). To produce the real embedded
  binary: build the frontend, `cp -r frontend/dist backend/webdist`, then
  `go build -tags embedfrontend`. `build.sh` must do all of this — a plain
  `go build` silently ships a binary with no frontend (serves a 501 on `/`
  instead of erroring), so don't skip the `-tags embedfrontend` flag.
- The embed only picks up what's in `backend/webdist` at Go build time — a
  stale copy means stale UI in the binary. Always rebuild the frontend and
  re-copy `frontend/dist` before rebuilding the Go binary.
- Before marking the embed milestone (spec §12 step 6) done, verify the
  binary runs standalone with `frontend/` and `node_modules/` deleted or
  moved elsewhere. That's the actual acceptance test.
- Port 8090 is the default; if taken, the app should fall back to an open
  port and use that in the auto-opened browser URL — don't hardcode 8090
  anywhere the fallback needs to reach.