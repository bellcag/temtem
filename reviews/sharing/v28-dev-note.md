# Process V28 — engineering note

**Chat:** Isolated v28 cut. Do not mix live v24, v25, v26, or published v27 into this thread.

Local routes: `/process-v28`, `/works-v28`.

Standalone live preview: https://bellcag.github.io/temtem/v28/

- Process: https://bellcag.github.io/temtem/v28/process
- Works: https://bellcag.github.io/temtem/v28/works

Live root stays v24 at https://bellcag.github.io/temtem/ — `/process` on root stays v24. `/v25/`, `/v26/`, and `/v27/` stay as published.

When publishing: add a `/v28/` folder only. Do not overwrite `/`, `/process`, `/v20/`, `/v25/`, `/v26/`, or `/v27/`.

## What changed from v27

v27 Process civic phase chips stay on `/process-v27` and the published `/v27/` folder.

v28 is the unpublished Works cut:

1. Numbered pack phases — Step N of 3, sentence-case title, role why-line (Before you apply / Apply for permits / After you submit)
2. Upload on a phone-width screen — first missing file opens, actions pin to the bottom, titles wrap
3. Samples sheet stacks title, close, and Good/Bad so they do not collide
4. Apply column can grow to `max-w-3xl` on desktop

In-work steps stay Checklist → Upload → Screen → Results. Attachments use `tempo:v28:attach` / `tempo:v28:screen` so they do not clash with v27 drafts.

## Demo

Same unit and seeded works as v26/v27 (`T3-AS-114`).

- **10 Feb** short pack — upload a file, screen, pass.
- **18 Mar** full pack — first screen shows issues; re-screen passes.
- No files → screening error, back to upload.
