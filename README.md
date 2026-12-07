# Internship Fit

An open-source internship application workspace that students and student organizations can customize. Review eligibility with evidence, organize real experiences, choose relevant content for a one-page resume, and track applications.

**Status: v0.1 research prototype.** No hiring-outcome claims. The default jobs and profile are fictional examples. This is not an exhaustive job board and does not auto-submit applications.

[中文使用说明](README.zh-CN.md) · [Customization](docs/customization.md) · [Architecture](docs/architecture.md) · [Validation](docs/validation.md)

The interface defaults to English, with natural Simplified Chinese available from the top-bar language selector. Your browser remembers your choice.

## Run locally

Install Node.js 22.9+ (Node 24 recommended), download the repository, and open a terminal in its folder:

```sh
npm start
```

Open `http://localhost:3000`. There are **no runtime npm dependencies** and no mandatory model credentials. Do not double-click `index.html`: ES modules need an HTTP server.

```sh
npm test
npm run build
```

`npm run build` creates a static `dist/` folder. Host it at a domain root, not an unconfigured subdirectory. Local-only server routes are not part of the static build.

## What works

| Capability | Static workspace | Local Node server |
| --- | --- | --- |
| Profile and real experience editor | Yes | Yes |
| Pasted job descriptions / JSON import | Yes | Yes |
| Evidence-backed manual qualification review | Yes | Yes |
| Configurable preference ranking | Yes | Yes |
| Resume preview, browser print-to-PDF | Yes | Yes |
| Tracker and saved resume versions | Yes | Yes |
| Shareable configuration presets | Yes | Yes |
| Company-specific Greenhouse / Lever sources | Subject to CORS/network limits | Same-origin server adapter |
| Optional AI rewrite suggestions | No | Yes, with your provider settings |

The deterministic keyword matcher is deliberately conservative, **not an AI eligibility classifier**. Automatic keyword extraction does not infer must-have requirements. Users confirm structured eligibility and record the source wording. Missing information remains unknown. A known graduation-year conflict is never overridden by preference ranking. Skills absent from a profile are evidence gaps, not proof that the person lacks them.

## Start with a workflow

1. Use the fictional profile for a tour, or create your own real profile. Clear the sample profile before preparing your own application.
2. Save a job using its title and full description, then open **Review requirements** to confirm required versus preferred skills and capture exact eligibility wording. An unsaved job form survives closing the dialog, but only in the same tab.
3. Review each check. Unknown work authorization and ambiguous requirements require clarification; a score does not resolve them. Use the quick filters to find saved jobs and postings with confirmed pay or remote status.
4. Adjust preferences in **Customize**. Export the configuration to share your setup without personal data.
5. Select a job and experiences, choose a resume template, and print to PDF. Use Letter paper, 100% scale, and turn browser headers/footers off. Review pagination; long content is not silently truncated.
6. Save a resume version. Use the timing shortcuts and **Update** in the tracker to manage deadlines, follow-ups, stages, and outcomes. No applications are transmitted by this tool.

## Sync a company board

In **Customize**, paste a Greenhouse or global Lever board URL, or select a provider and enter its company ID. **Sync** opens a preview. Select a category for new postings or choose all postings. Inspect the old and new text before applying. Existing postings are checked against every ID on the board regardless of category. Your manual edits, evidence and application records are preserved. Open the posting's source history to compare later revisions.

A source observation expires after seven days. Refresh the board to see the latest observation. Lever's workplace type and numeric salary range are recorded with their provider field names. Fields outside the supplied evidence remain open for review.

## Optional AI

Copy `.env.example` to `.env` and set:

```dotenv
AI_BASE_URL=https://your-provider.example/v1
AI_MODEL=your-model
AI_API_KEY=your-private-key
```

Use a compatible HTTPS Chat Completions provider that returns JSON. Credentials stay on the loopback server. Review the outgoing job, selected experience lines and style preference before sending. You can mask common contact details, edit the text, omit individual lines and inspect the exact JSON request. Experience IDs are temporary aliases. Free text can contain names or other identifying details beyond the masker's coverage.

Each proposed line must cite a source line. Quantitative statements must retain their original wording. The validator also detects certain added tools and leadership claims. Compare the remaining wording with the source before selecting any line. Accepted text applies to this job’s resume draft. Its wording history supports undo and keeps the original experience and previously saved versions intact.

## Data and customization

The app starts with session-only state. Optional local storage stays in the current browser. Profile and settings drafts survive navigation. A second tab with stale state must compare the copies before replacing the saved workspace. Large backups use gzip when both compression and restoration are supported. Full backups contain private data; configuration exports do not. There is no cloud account, analytics, or application database. The app never sends your profile to employers. Company source requests contact those recruitment services. AI requests are sent only after the explicit in-app action.

You can change branding, filtering, ranking weights, keywords, templates, section order, source boards and AI style instructions without editing code. Developers can replace the matcher, add source adapters or change the workflow. See [customization](docs/customization.md).

## Known limits

- Only the company boards you add are queried. A posting absent from its latest board response can still have a saved history and application record.
- Lever integration targets its global instance, not its EU instance.
- Employment authorization is recorded as source wording, never adjudicated. Company sponsorship history is not used to infer a particular role's eligibility.
- Major matching and location matching are literal keyword comparisons; no school-prestige, gender, demographic or inferred hiring-preference ranking.
- Graduation windows support years and months. Class standing is recorded separately. When a student only supplies a year overlapping part of a permitted window, the check remains open.
- Source status is an observation at retrieval time, not a guarantee the employer is still accepting applications.
- When source text changes, its previous version and the student’s review are kept. The current assessment calls for rechecking affected evidence.
- The Node service is for local use. Do not expose it publicly without adding authentication, per-user isolation, abuse controls and an appropriate secret management layer.
- No automatic cloud sync, resume PDF parsing, universal job scraping, email sending or mass application submission.

## Open source

MIT licensed. Public source does not grant rights to redistribute third-party job descriptions. Export your own configuration and use fictional cases for issues and contributions. Keep real resumes, private backups, contact details and `.env` out of the repository.

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
