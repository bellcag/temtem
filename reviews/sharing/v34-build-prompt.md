# Project v34 — build prompt

Copy everything below the line into a new chat when you are ready to implement.

---

You are implementing **TeMPo v34**: a new isolated cut of the project module. Start from the current **v33** project page. Do not rebuild Home or Process. The only behaviour change is what a person sees on a project after they confirm the scope questions.

## Source

Work from the live v33 project, not from an older works page and not from Figma.

- Project: `/works-v33` (`src/pages/WorksV28.tsx`, edition `v33`)
- What the system assigns: `v33ProjectOutcome` in `src/lib/process-v33-feed.ts`
- Permit briefs already written: `permitExplainFor` in `src/lib/process-permit-explain.ts` (the `what` line)
- Upload and screening already built: `SketchPermit` in `src/pages/WorksV28.tsx`

v33 today, after **Confirm** on Scope of Works, is a phase rail. One phase is on screen at a time:

1. Steps before the permit. Each card ends with **I have done this**. **Next Step** waits until every box is checked.
2. **Permit Application** as its own phase: upload, screen, then a numbered pair (download the zip, open OneCalendar) plus **I have submitted this in OneCalendar**.
3. Steps before the unit opens. They stay locked until that checkbox, then each one has **I have done this** again. **Finish** closes the project.

v34 replaces that rail on the project page.

## Isolation

v34 is a side cut. Leave v33 and every earlier version working.

- New routes only: `/home-v34`, `/process-v34`, `/works-v34`.
- Home v34 and Process v34 are the current v33 pages, with works links pointed at `/works-v34`. Do not restyle them.
- The new project flow runs only on `/works-v34`.
- Do not change what `/works-v33`, `/home-v33`, or `/process-v33` render. v33 logic lives inside shared files (`WorksV28.tsx`, `process-v33-feed.ts`, `process-v31-preview.ts`). Gate the new flow so those paths stay identical. If a shared component must grow a branch, the v33 branch is the current code.
- Add `.cursor/rules/works-v34-isolated.mdc`: edit the v34 project path only; do not change v16–v33 routes; do not publish over `/`, `/v16/`–`/v33/`. If asked to publish later, add a new `/v34/` folder only.
- In `src/App.tsx`, add the three routes. Do not change `HOME_LIVE`, `PROCESS_LIVE`, `/home`, or `/process`.
- In the side nav, add a preview row **Home v34**. Keep the existing preview rows. On `/home-v34`, `/process-v34`, and `/works-v34`, Home, Process, and Works go to the v34 routes.
- Keep CAG / Runway tokens, Lato, and existing `src/components/dls/*` atoms. Follow `po-internal-guide.mdc`: never surface OneDrive, Newforma, SharePoint, Hard Disk, Customer Discovery Insights, Key Management System, or Procurement to tenant or contractor. OneCalendar stays, because that is where the tenant’s contractor submits the permit.

## After the questions

Scope of Works stays: same questions, same **Save Draft**, same **Confirm**, same **Edit Answers** while the project is still open. Confirming still locks the answers and the system still decides the steps from those answers (`v33ProjectOutcome`).

Do not stop on the scope-results card. Confirming lands on the project list below.

When the confirmed outcome has all three of these, show them as **one list on one page**:

1. Steps to finish before the permit application (`group: "before"`).
2. The permit application.
3. Steps to finish before the unit opens (`group: "after"`).

All three are visible together. Do not use the phase rail. Do not hide a later step behind “Opens after the permit is submitted.” Do not make **Next Step** the way to reveal the next group.

**Permit Application is one step in that list**, numbered with the others. It is not its own phase and not a second page.

If the outcome is missing one of the three, use the same single list and omit the missing part. Do not bring the v33 phase rail back for a thinner project. If there are no permits, there is no Permit Application step and no OneCalendar close. If the answers mean no permit and no steps, keep the current “No permit needed for this work” result.

## What each step shows

Before-permit steps and before-opening steps keep the v33 card: title, lead, reason tags, people, documents. They are there to read.

Remove every “I have done this” checkbox, and remove **I have submitted this in OneCalendar**. Do not replace them with another control that marks a step done. A step is not a declaration.

## Inside the Permit Application step

This one step contains, in this order:

1. **The permits to submit.** One block per permit the system assigned. Each block is the permit name and one short brief of what it is for. Use `permitExplainFor(name).what`. Do not open a sheet or a second overlay to read that brief. Do not invent new permit copy.
2. **Upload and screen.** The existing file list and screening for those permits: required files, attach, remove, sample, **Screen These Files**, the screening wait, and **Screen Again** when a file is flagged. Grouping, required versus optional, and who supplies the file stay as they are on v33.

Screening is still required. Passing screening is what makes the package ready. It is not a checkbox.

## Closing the project

When screening has passed and every required file is in, the package is ready. The next action on that permit step is one primary button: **Submit to OneCalendar**.

- It opens `https://onecalendar.changiairport.com` in a new tab.
- It closes this project. Closing does not wait for another checkbox, and it does not unlock a phase — the other steps were already on the page.
- **Download** sits beside it as a secondary action. The zip is the file they attach in OneCalendar. Download does not close the project and is not a numbered step they must tick.

While the package is not ready, that button is not available. The screen action stays the forward action, as it is today when files are missing or flagged.

## Coming back

Opening a closed project shows a summary, not the working form.

- Project name, unit, and the line that these answers set the steps and permits.
- The same step list, read-only: before-permit steps, the permits with their briefs, before-opening steps.
- **Download**, so they can take the zip again.
- No upload controls, no screening button, no checkboxes, no **Submit to OneCalendar** a second time.
- **Edit Answers** is not on the summary. Changing scope is for an open project.

## Home

Do not redesign Home. On Home v34, a works row must not describe the old four-phase rail (**Step 2 of 4**, Pre-application, Permit Application, Pre-opening as separate phases). While the project is open, the caption is that the project is in progress. After **Submit to OneCalendar**, the caption is that the project is closed. The row still opens `/works-v34`.

## Done when

- Confirming a project that needs before-permit steps, a permit application, and before-opening steps shows all of those on one page. Permit Application is a single numbered step in that list.
- Inside that step, each permit name is followed by its existing one-line brief, then the upload and screen section.
- No step has a done checkbox. **I have submitted this in OneCalendar** is gone.
- After the files pass screening, **Submit to OneCalendar** closes the project. **Download** is available then, and again from the summary.
- Reopening a closed project shows the summary and download, not the working upload form.
- A project with no permit has no OneCalendar close. A project with nothing to do still shows the current empty result.
- `/works-v33`, `/home-v33`, and `/process-v33` behave as they do now.
