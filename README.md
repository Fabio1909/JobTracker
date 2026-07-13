# Job Tracker

A local-only, self-starting job application tracker. Applications are
modeled as a timeline of dated events (applied → phone screen → interview
→ offer, etc.) rather than a single status field, alongside a target
company backlog and a markdown knowledge base. It runs as a single
compiled binary: double-click it, a local web server starts, your default
browser opens automatically, and everything is stored in one SQLite file.
No terminal, no Docker, no external services.

## Features

- **Kanban board** — the default view; drag applications between To
  Apply / Applied / Interviewing / Offer / Rejected-Closed columns.
- **Company target list ("Sandbox")** — a backlog of companies you're
  interested in, independent of whether you've applied yet.
- **Application timeline** — every application is a chronological list of
  events (screens, interviews, offers, etc.) with markdown notes on each.
- **Markdown knowledge base** — multiple notes documents with tags, for
  your application philosophy, prep notes, and research.

## Build

Requirements (build-time only — the compiled binary itself needs neither):
Go 1.26+ (matches `backend/go.mod`), Node/npm.

```bash
./build.sh
```

Produces a single executable at `dist/job-tracker`.

## Run

```bash
./dist/job-tracker
```

Starts a local server (default `http://localhost:8090`, falling back to
an open port if 8090 is taken) and opens it in your default browser
automatically. Keep the process running; close it (or use the app's Quit
action) to stop the server.

## Data

Data lives in a single SQLite file in an OS-specific app-support
directory, not inside this repo:

- macOS: `~/Library/Application Support/JobTracker/tracker.db`
- Linux: `~/.local/share/JobTracker/tracker.db`
- Windows: `%APPDATA%\JobTracker\tracker.db`

Backing up or moving your tracker is just copying that one file.

## Development

- `cd backend && go run .` — run the backend alone against
  `localhost:8090` for fast iteration (the frontend isn't embedded in
  this mode).
- `cd frontend && npm run dev` — Vite dev server, proxies `/api` calls to
  the backend above.
- `cd backend && go test ./...` — backend tests.
- `cd frontend && npm test` — frontend unit tests.

## Packaging polish (optional)

The raw binary from `./build.sh` works standalone on any platform as-is.
For a proper double-clickable "app icon" experience:

- **macOS**: wrap the binary in a minimal `.app` bundle (a folder with
  `Contents/MacOS/job-tracker` and an `Info.plist`) for a real icon and no
  terminal flash.
- **Windows**: build with `-ldflags -H=windowsgui` to suppress the
  console window, and embed a `.ico` with a tool like `rsrc`.
- **Linux**: ship a `.desktop` file pointing at the binary with an icon
  path, placed in `~/.local/share/applications/`.
