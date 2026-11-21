# Architecture and data flow

The client is a dependency-free ES-module application. A small optional Node HTTP server provides same-origin source requests and a model adapter. Static deployment contains only the `public/` assets.

| File | Responsibility |
| --- | --- |
| `public/app.mjs` | UI, forms, dialogs, workspace state, source sync, explicit AI review |
| `public/engine.mjs` | Validation, keyword matching, qualification checks, resume generation |
| `public/fixtures.mjs` | Clearly fictional examples and configuration presets |
| `public/workspace.mjs` | Backup validation, import previews, storage revision checks and locking |
| `public/sources.mjs`, `source-data.mjs` | Shared source adapters, field changes, freshness and review history |
| `public/qualifications.mjs`, `skills.mjs` | Field-level eligibility checks, bilingual skills and ranking |
| `public/resume-drafts.mjs`, `resume-paper.mjs` | Job-specific drafts, immutable versions, paper layout and print/export |
| `public/tracker.mjs`, `ai-review.mjs` | Application stages and dates, line-level review and undo |
| `public/style.css`, `tracker.css` | Responsive application styles |
| `server.mjs` | Loopback HTTP service; public board adapters; optional AI calls |
| `tests/` | Qualification, data-boundary, adapter and server tests |
| `scripts/build.mjs` | Copy static assets to `dist/` |

## Data boundaries

- Initial state is memory-only. Enabling persistence stores the workspace under `internship-fit-v1` in localStorage. Disabling it deletes that saved copy.
- Config exports contain settings only. Workspace backups include profile, jobs, applications, form drafts, job-specific resume drafts and saved versions. Version-1 data is still read. A backup is validated before replacing an active workspace.
- Static hosting receives ordinary asset requests; the application does not upload profiles. Hosting providers may maintain operational access logs.
- Public source sync sends company-board requests, not the student's profile.
- Optional AI calls send the selected job, selected experience text and style preferences through the local server to the configured provider. Explicit in-app confirmation precedes the request.
- `.env` never sits under public assets and is ignored by Git.
- Imported markup is escaped on screen. Downloaded resume snapshots use an element/attribute allowlist.

## Trust and deployment

The server binds to loopback and rejects non-local API Host headers and cross-origin API requests. It is a single-user local service, not a ready-made multi-tenant backend. Public hosting of the backend requires authentication, authorization, rate/usage controls, TLS and a deliberate privacy design.

The default static experience does not include AI credentials. Source fetches may fail under external CORS policies. All failure states leave existing records intact.

The static asset paths assume root deployment. A GitHub Pages project path requires adjusting absolute asset paths; a root custom domain or a static host with `dist/` as root works directly.

## Extensibility

The site feature-detects `document.modelContext` and exposes one read-only `list_internship_matches` tool. It returns current assessments and does not modify state. Unsupported browsers run the normal UI. This optional capability is not required for any primary workflow.
