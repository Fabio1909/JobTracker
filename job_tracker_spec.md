# Job Application Tracker — Technical Specification

**Purpose of this document:** This is a complete implementation spec for a coding agent to build the system end-to-end. It assumes no prior context beyond what's written here.

---

## 1. Overview

A local-only, self-starting web application for tracking job applications across companies and roles. Unlike a flat spreadsheet, applications are modeled as a **timeline of events** (applied → phone screen → interview → offer, etc.), each with its own date and freeform notes. The app also includes a target-company backlog and a markdown-based knowledge base for the user's application philosophy, prep notes, and research.

The app runs as a single compiled binary. Double-clicking it starts a local web server, opens the default browser to it automatically, and reads/writes a single SQLite file on disk. No terminal, no Docker, no external services.

---

## 2. Goals

- Track applications as a sequence of dated, annotated **events**, not a single row/status.
- Track a **backlog of target companies**, independent of whether an application exists yet.
- Store structured metadata per application (salary range, contract type, job posting URL, etc.).
- Provide a **Kanban-style board** for the active pipeline.
- Provide a **markdown knowledge base** (multiple documents, sections, tags) for notes and philosophy.
- Run entirely locally: single executable, single SQLite file, zero external dependencies, zero install steps.
- Be launchable like a desktop app (double-click an icon) even though it's technically a local web server.

## 3. Non-Goals (v1)

- No multi-user / auth / accounts. This is a single-user local tool.
- No cloud sync, no remote deployment. (Architecture should not preclude it later, but don't build for it now.)
- No email parsing / integrations with job boards. Data entry is manual.
- No file attachments (resumes, cover letters) in v1 — noted as a future enhancement.

---

## 4. Architecture

### 4.1 Pattern: self-starting embedded web server

- **Backend:** Go.
- **Frontend:** TypeScript + React, built with Vite.
- **Database:** SQLite, single file on disk (e.g. `tracker.db`), accessed via `database/sql` + a driver (`mattn/go-sqlite3` or the pure-Go `modernc.org/sqlite` to avoid CGO if possible — prefer the pure-Go driver for build simplicity).
- **Packaging:** Go's `embed` package bakes the built frontend (`frontend/dist`) directly into the Go binary. The result is one executable file with no external assets.
- **Startup behavior:** on launch, the binary:
  1. Locates/creates the SQLite file in a fixed local data directory (see §8).
  2. Starts an HTTP server on `localhost` on a fixed or auto-selected port.
  3. Opens the OS default browser to that URL automatically (`xdg-open` / `open` / `rundll32` depending on OS).
  4. Keeps running until the process is killed (e.g., closing the terminal window it launched from, or a "Quit" affordance in the UI that calls a `/api/shutdown` endpoint).

### 4.2 Project structure

```
job-tracker/
├── frontend/                 # Vite + React + TypeScript
│   ├── src/
│   │   ├── views/             # Kanban, ApplicationDetail, Companies, Notes
│   │   ├── components/
│   │   ├── api/                # typed fetch wrappers for backend REST API
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── main.go                # server bootstrap, browser auto-open
│   ├── db/
│   │   ├── migrations/         # .sql migration files, applied on startup
│   │   └── db.go               # connection + migration runner
│   ├── handlers/
│   │   ├── companies.go
│   │   ├── applications.go
│   │   ├── events.go
│   │   └── notes.go
│   ├── models/                 # Go structs matching DB tables
│   └── go.mod
├── build.sh                   # builds frontend, embeds it, compiles Go binary
└── README.md
```

### 4.3 Build pipeline (`build.sh`)

```bash
#!/usr/bin/env bash
set -e
cd frontend && npm install && npm run build && cd ..
cd backend && go build -o ../dist/job-tracker ../backend && cd ..
echo "Binary at dist/job-tracker"
```

Output: a single executable at `dist/job-tracker` (or `job-tracker.exe` on Windows). This is the "app icon" the user double-clicks.

---

## 5. Data Model

SQLite schema, normalized. All timestamps stored as ISO-8601 strings (`YYYY-MM-DD` for dates, `YYYY-MM-DDTHH:MM:SS` for datetimes).

### 5.1 `companies`

| Column | Type | Notes |
|---|---|---|
| id | INTEGER PK AUTOINCREMENT | |
| name | TEXT NOT NULL | |
| website | TEXT | |
| industry | TEXT | |
| target_priority | INTEGER | 1 (high) – 5 (low), user-defined |
| notes | TEXT | freeform markdown, quick notes about the company |
| created_at | TEXT NOT NULL | |
| updated_at | TEXT NOT NULL | |

A company can exist in the backlog with **no applications** — this is the "target list" use case.

### 5.2 `applications`

| Column | Type | Notes |
|---|---|---|
| id | INTEGER PK AUTOINCREMENT | |
| company_id | INTEGER NOT NULL | FK → companies.id |
| role_title | TEXT NOT NULL | |
| job_description_url | TEXT | |
| contract_type | TEXT | enum-like: `full_time`, `contract`, `internship`, `part_time` |
| salary_min | REAL | gross, annual |
| salary_max | REAL | gross, annual |
| currency | TEXT | default `EUR` |
| net_income_estimate | REAL | optional, user-calculated |
| location | TEXT | e.g. "Milan / Remote" |
| status | TEXT NOT NULL | derived/settable: `active`, `offer`, `rejected`, `withdrawn`, `ghosted` — see §5.4 |
| created_at | TEXT NOT NULL | |
| updated_at | TEXT NOT NULL | |

### 5.3 `events`

| Column | Type | Notes |
|---|---|---|
| id | INTEGER PK AUTOINCREMENT | |
| application_id | INTEGER NOT NULL | FK → applications.id |
| event_type | TEXT NOT NULL | see enum below |
| event_date | TEXT NOT NULL | date this happened/is scheduled |
| interviewer_name | TEXT | optional |
| comments | TEXT | markdown, freeform notes on how it went |
| sort_order | INTEGER | for manual reordering if two events share a date |
| created_at | TEXT NOT NULL | |

**`event_type` suggested enum** (stored as free text so the user can add custom ones from the UI, but the frontend should offer these as presets):
`applied`, `hr_screen_scheduled`, `hr_screen`, `phone_screen`, `technical_interview`, `onsite_interview`, `take_home_assignment`, `reference_check`, `offer_received`, `offer_negotiation`, `rejected`, `withdrew`, `follow_up`, `other`

Events form the **timeline** — an application's detail view is a chronological (sortable by `event_date` then `sort_order`) list of these.

### 5.4 Application status derivation

`applications.status` is a stored field the user can override, but the UI should **suggest** it based on the latest event:
- Latest event is `offer_received` or `offer_negotiation` → suggest `offer`
- Latest event is `rejected` → suggest `rejected`
- Latest event is `withdrew` → suggest `withdrawn`
- No event in >30 days and no terminal event → suggest `ghosted`
- Otherwise → `active`

This drives the Kanban board columns (§6.1).

### 5.5 `notes` (knowledge base documents)

| Column | Type | Notes |
|---|---|---|
| id | INTEGER PK AUTOINCREMENT | |
| title | TEXT NOT NULL | |
| content | TEXT NOT NULL | raw markdown |
| tags | TEXT | comma-separated, or JSON array as text |
| created_at | TEXT NOT NULL | |
| updated_at | TEXT NOT NULL | |

**Design decision:** notes are stored in SQLite (not as loose `.md` files on disk), so that everything lives in the one `tracker.db` file — one file to back up, no filesystem-sync edge cases, and it enables simple full-text search via SQLite FTS5 later. If the user later wants raw files for git-versioning their philosophy docs, that's a clean v2 addition (export/import to `.md` files), not a v1 requirement.

### 5.6 Migrations

Ship schema as numbered SQL files in `backend/db/migrations/` (`0001_init.sql`, etc.), applied automatically on startup against a `schema_migrations` tracking table. This lets the spec evolve without hand-editing the live `tracker.db`.

---

## 6. Frontend Features

### 6.1 Kanban Board (default/home view)

- Columns: **To Apply**, **Applied**, **Interviewing**, **Offer**, **Rejected/Closed** (derived from `applications.status`, with "Interviewing" being a UI-level grouping of active applications that have at least one interview-type event).
- Cards show: company name, role title, days since last event, latest event type.
- Drag-and-drop between columns updates `applications.status` directly (manual override).
- Clicking a card opens the Application Detail view.

### 6.2 Application Detail / Timeline View

- Header: company, role, salary range, contract type, location, link to job posting.
- Body: vertical timeline of `events`, newest or oldest first (toggle), each showing date, type, interviewer, and rendered markdown comments.
- "Add Event" button: opens a form (event type dropdown with presets + custom text option, date picker, interviewer field, markdown comment textarea with live preview).
- Inline edit/delete on existing events.
- Edit application metadata (salary, status override, etc.) via an edit panel.

### 6.3 Company Target List ("Sandbox")

- Table/grid view of all `companies`, sortable by `target_priority`.
- Each row: name, website, industry, priority, quick notes, and a count of applications tied to it (0 if pure backlog).
- "Convert to Application" action: pre-fills a new Application form with the company already selected.
- Add/edit/delete companies directly here.

### 6.4 Markdown Knowledge Base

- List view of all `notes`, filterable by tag, searchable by title/content substring match.
- Editor: split-pane markdown source + live rendered preview (use `react-markdown` + a markdown-friendly Tailwind typography plugin).
- Support multiple documents (e.g., "Application Philosophy", "Interview Cheat Sheet — System Design", "Salary Negotiation Notes").
- Tags as simple comma-separated input, rendered as pills in the list view.

### 6.5 Global search (nice-to-have, not blocking v1)

Simple client-side or backend `LIKE` search across company names, role titles, and note titles/content, exposed as a single search bar in the nav.

---

## 7. Backend API Spec

All endpoints return JSON. Base path `/api`.

### Companies
- `GET /api/companies` — list all, sortable via `?sort=priority`
- `POST /api/companies` — create
- `GET /api/companies/:id`
- `PUT /api/companies/:id`
- `DELETE /api/companies/:id`

### Applications
- `GET /api/applications` — list all, optionally `?status=active`
- `POST /api/applications` — create (requires `company_id`)
- `GET /api/applications/:id` — includes nested `events` array
- `PUT /api/applications/:id`
- `DELETE /api/applications/:id` — cascades to delete its events

### Events
- `POST /api/applications/:id/events` — add event to an application
- `PUT /api/events/:id` — edit an event
- `DELETE /api/events/:id`

### Notes
- `GET /api/notes` — list all (title, tags, updated_at only — no full content, for list performance)
- `GET /api/notes/:id` — full content
- `POST /api/notes`
- `PUT /api/notes/:id`
- `DELETE /api/notes/:id`

### System
- `GET /api/health` — liveness check
- `POST /api/shutdown` — graceful shutdown, for an in-app "Quit" button

All write endpoints should set `updated_at` server-side. Validation: `role_title`, `company_id` (for applications), `event_type`/`event_date` (for events), and `title`/`content` (for notes) are required; return `400` with a field-level error message on failure.

---

## 8. Local File System / Data Location

- On startup, the app resolves a data directory:
  - macOS: `~/Library/Application Support/JobTracker/`
  - Linux: `~/.local/share/JobTracker/`
  - Windows: `%APPDATA%\JobTracker\`
- `tracker.db` lives inside that directory.
- If the directory or file doesn't exist, create it on first run (this is effectively the "onboarding" — no setup wizard needed).
- Backing up or moving the entire tracker = copying this one file.

---

## 9. Non-Functional Requirements

- **Zero external dependencies at runtime**: no Node, no Python, no Postgres, no internet connection required.
- **Single binary** per OS/architecture (build separately for macOS arm64/x64, Linux x64, Windows x64 as needed).
- **Fast startup**: server should be ready and the browser tab open within ~1 second on a modern machine.
- **Data durability**: every write goes straight to SQLite (WAL mode recommended: `PRAGMA journal_mode=WAL;`) so there's no in-memory buffer that could lose data on an unexpected quit.
- **Port handling**: default to a fixed port (e.g. `8090`); if it's taken, fall back to searching an open port and use that in the auto-opened browser URL.

---

## 10. Build & Run Instructions (for README)

```bash
# one-time build
./build.sh

# run
./dist/job-tracker
# → opens http://localhost:8090 in your default browser automatically
```

To create a double-clickable "app icon" experience on each OS:
- **macOS:** wrap the binary in a minimal `.app` bundle (a folder with `Contents/MacOS/job-tracker` and an `Info.plist`) so it has a real icon and no terminal flash.
- **Windows:** compile with `-ldflags -H=windowsgui` to suppress the console window; use `rsrc` or similar to embed a `.ico`.
- **Linux:** ship a `.desktop` file pointing at the binary with an icon path, placed in `~/.local/share/applications/`.

(This packaging step is polish, not required for the app to function — the raw binary works standalone on all platforms.)

---

## 11. Future Enhancements (explicitly out of scope for v1)

- File attachments (resumes/cover letters) linked to applications, stored as copied files + path reference in SQLite.
- Full-text search via SQLite FTS5 across notes and application comments.
- Export notes to raw `.md` files for git-based version control.
- Reminders/notifications for stale applications (e.g., "no update in 14 days").
- Optional cloud sync/remote deployment (Postgres + hosted frontend), following the architecture already discussed but deferred in favor of local-only v1.

---

## 12. Build Order Suggestion (for the coding agent)

1. Scaffold `backend/` with Go module, SQLite connection, and migration runner. Implement `companies`, `applications`, `events` tables + CRUD handlers first (core loop).
2. Add `notes` table + handlers.
3. Wire up `main.go`: server start, browser auto-open, `/api/shutdown`.
4. Scaffold `frontend/` with Vite + React + TS + Tailwind. Build API client wrappers matching §7.
5. Build views in this order: Company Target List → Application Detail/Timeline → Kanban Board → Notes/Knowledge Base.
6. Wire `//go:embed` of `frontend/dist` into the Go binary; confirm single-binary run works with no `frontend/` or `node_modules` present alongside it.
7. Write `build.sh` and README with run instructions.