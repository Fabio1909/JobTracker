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

## Build & Run (step by step)

1. **Check prerequisites** — you need Go 1.26+ (matches `backend/go.mod`)
   and Node/npm installed, but only for this build step; the resulting
   binary needs neither.
   ```bash
   go version    # should print go1.26 or newer
   node -v       # any reasonably recent version
   ```
2. **From the repo root**, run the build script:
   ```bash
   ./build.sh
   ```
   This installs frontend dependencies, builds the React app, then
   compiles the Go backend with that frontend baked in. It takes a few
   seconds to a couple minutes the first time (npm install). When it
   finishes you'll see:
   ```
   Binary at dist/job-tracker
   ```
3. **Run it:**
   ```bash
   ./dist/job-tracker
   ```
4. **What happens next:** a local server starts (default
   `http://localhost:8090`, falling back to an open port if 8090 is
   taken), and your default browser opens to it automatically — you
   should land on the Kanban board. The terminal keeps printing logs and
   the process keeps running in the foreground; leave that terminal
   window open while you use the app.
5. **To stop it:** press `Ctrl+C` in that terminal (or close the
   terminal window). There's also a `POST /api/shutdown` endpoint for a
   graceful shutdown (e.g. `curl -X POST localhost:8090/api/shutdown`),
   though no in-app Quit button calls it yet.

You only need to repeat step 2 (`./build.sh`) after pulling code changes;
otherwise `./dist/job-tracker` from step 3 is all you need going forward.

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

- **macOS**: run `./package_macos.sh` (builds the app, then wraps it in a
  minimal `dist/JobTracker.app` bundle). Double-click `dist/JobTracker.app`
  to launch it — no terminal needed — or drag it to `/Applications` or
  your Dock for a permanent launcher. No code signing/notarization
  required for this: those only matter when distributing an app to other
  people's Macs, not for running something you built yourself locally.
  macOS may still show a one-time "are you sure you want to open this?"
  prompt the first time — click Open. There's no in-app Quit button yet,
  so quit it the normal Mac way: right-click the Dock icon → Quit, or
  Cmd+Q while it's focused.
- **Windows**: build with `-ldflags -H=windowsgui` to suppress the
  console window, and embed a `.ico` with a tool like `rsrc`.
- **Linux**: ship a `.desktop` file pointing at the binary with an icon
  path, placed in `~/.local/share/applications/`.
