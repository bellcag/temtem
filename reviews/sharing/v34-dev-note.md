# TeMPo v34 — note for the dev handover

Paste this into the Confluence handover page for v34. It adds to the v33 note (`reviews/sharing/v33-dev-note.md`); where they differ, this note wins.

Applies to step cards in **Tenancy Journey** (`/process-v34`) and **Projects** (`/works-v34`).

## Opening a project from the list goes to its next action

Tapping a project on the Projects list or the Home **Projects** card opens the page where the status's action happens.

| Status | Opens |
|---|---|
| Start Scope, Continue Scope, Confirm Scope | Scope of Works questions |
| Steps to Follow (steps only, no permit) | Project steps |
| No Permit Needed | Scope result |
| Upload Documents, Screen Documents, Fix Flagged Documents, Download and Submit | **Permit Application**, at the part that matches the status |
| Waiting on Contractor with a documents note (tenant, Project Officer) | **Permit Application** (read-only for tenants) |
| Waiting on Contractor, scope notes | Project steps |

The Permit Application always shows **Project steps** above the card to go back. Steps before opening still remain after submitting, so this link must not be dropped.

The status must come from the pack's real state, not a generic "in progress" value:

| Pack state | Status |
|---|---|
| Required files missing | Upload Documents |
| All files attached, not screened | Screen Documents |
| Screening flagged files | Fix Flagged Documents |
| Screening passed | Download and Submit |

Prototype: `v34OpensPermit` and `v31RowCue` in `src/lib/process-v31-cue.ts`. Readiness keeps the specific move in `stepMove` (`src/lib/process-v28-readiness.ts`).

### Statuses only come from what the system can see

Steps have no "Mark as done", so no status may wait on a step being finished. TeMPo can only see the scope answers, the permit files and screening, and the OneCalendar submit.

- A project with a permit shows its permit status as soon as the scope is confirmed, even if steps before the permit are still open. Those steps stay on the project page as guidance.
- A project with steps but no permit shows **Steps to Follow**. This is a neutral status, not a to-do.
- Submitting to OneCalendar closes the project, and it moves to **Past**. Steps before opening remain on its page.
- Do not use **Finish Steps Before You Apply** or **Complete Opening Checks**. Bring them back only if a CAG system starts reporting step completion, for example BMC endorsing the Joint Site Inspection or IFM passing the Pre-Opening Inspection.

Prototype: `stepsUntracked` in `src/lib/process-v28-readiness.ts`.

## Tenants only view projects

The contractor does the project steps and the permit application. The tenant can open and read everything but cannot act.

- **List and Home:** permit statuses read **Waiting on Contractor**, with the state as the note (Documents to Upload, Documents to Screen, Documents Flagged, Documents Passed). Rows have no Archive / Delete menu. Tapping a row with a permit status opens the Permit Application, read-only. Other rows open Project steps.
- **Step cards:** no Systems links (booking, OneCalendar, Outlook scheduler). Documents stay readable.
- **Permit Application:** no upload, remove, skip, screen, download or submit. Lines name the contractor as the actor, for example "Your contractor replaces the flagged files below, then screens again."

## "Permits and documents" sheet

Opened from **Preview required permits and documents** on the Permit Application step. It lists what the pack needs, so it should show as much as possible without scrolling.

| Spec | Phone (< 768px) | Tablet (768–1279px) | Desktop (≥ 1280px) |
|---|---|---|---|
| Shape | Bottom sheet, top corners 2xl radius | Centred dialog, 2xl radius | Centred dialog, 2xl radius |
| Max width | Full width | 768px | 768px |
| Max height | 90vh | 80vh | Screen height minus 48px (24px top and bottom) |
| Space around the dialog | None | 32px | 24px |
| Columns | Permits, then Documents, stacked | Permits and Documents, equal halves | Permits and Documents, equal halves |

- Desktop grows taller, not wider. The width stays at 768px so rows remain easy to scan.
- The dialog only grows as tall as its content. Short lists keep a short dialog.
- Both cards are top-aligned. A short Permits card does not stretch to the height of the Documents card.
- Header (title, line, close) stays fixed. Only the body scrolls.
- **Scrollbar always visible when the body overflows.** macOS hides scrollbars until you scroll, so people miss the extra rows. Use a 6px track, a Grey 300 thumb with a fully rounded end, and a transparent track. In Firefox, use `scrollbar-width: thin` and `scrollbar-color: Grey 300 transparent`.

### How the prototype does it

- `PackGlanceSheet` in `src/pages/WorksV28.tsx`.
- Scrollbar: `.scroll-visible` in `src/index.css`.

## Step card heading: number badge and title alignment

The step number badge and the title share one centre line, whether the title is one line or wraps.

| Rule | Value |
|---|---|
| Badge | 24 × 24px circle |
| Title | Lato Bold 16px, **line height 24px** on every line |
| Row | Badge and title top-aligned, 8px gap |
| Badge offset | None. Do not nudge the badge down |

Because the title line height equals the badge height, the badge centre sits on the first line's centre (12px from the top) in both cases:

- **One-line title:** badge and title are centred on each other.
- **Wrapped title:** badge stays beside the first line. Later lines run under the title, not under the badge.

Do not use a 20px title line height with a 2px badge offset. That leaves one-line titles 4px higher than the badge centre.

### How the prototype does it

- `GuideStepHeading` in `src/pages/v26-guide-card.tsx`: title `leading-6`, badge wrapper with no top margin.
- Badge: `StepIndexMark` in `src/components/v31/StepIndexMark.tsx`.

## "Steps involved" rule is brand purple

The 2px rule on the left of the **Steps involved** block is **Purple 600** (`#7A35B0`), not grey. These are the actions the reader has to take, so the rule marks them as the important part of the card. Keep it the only purple accent in the card body.

Prototype: `ProcessAside` in `src/pages/v26-guide-card.tsx`.

## Conditional steps: "Required for" sits beside the title

v34 replaces the v33 purple **Required for:** band with a quiet info tip after the title.

- An info icon (16px) sits inline after the last word of the title, on the title's line. If the title wraps, the icon follows the last word.
- Hover, focus, or tap shows a tooltip: **Required for:** followed by the scope answers, comma-separated, e.g. *Required for: Retail unit, F&B unit*.
- The accessible name is the full tooltip text.
- **When the icon wraps to its own line, it starts flush with the title's left edge.** No indent.
- **When it sits beside the last word, the gap is 6px** from the word to the glyph.

To get both, space the icon with a real space character, not a left margin. A trailing space collapses at a line break, so the wrapped icon starts at 0. A margin would travel with the icon and indent it. The icon's 20px hit area holds a 16px glyph, so pull the hit area left by 2px to put the glyph, not the hit area, on the title edge.
- Same treatment in Tenancy Journey and Projects. No band, and no reason chips on the card.

The v33 tag-writing rules still apply: noun phrases, name the scope answer rather than the step, 32-character limit.

### How the prototype does it

- `BecauseTitleHint` in `src/pages/v26-guide-card.tsx`, passed as `titleBelow` to `V26GuideCard`. Spacing: a space with `word-spacing: 3px`, then the tip with `-ml-0.5`.
- Tenancy Journey: `src/pages/ProcessV31.tsx`. Projects: `ProjectSittingCard` in `src/pages/WorksV28.tsx`.

## "Note to Stakeholders & Team" is not built

v33 showed a blue **Note to Stakeholders & Team** bar on some step cards and scope questions. v34 removes it everywhere: Tenancy Journey cards, Projects cards, and Projects scope questions.

**Do not build it from the prototype.** Where this content lives (and whether it stays) is still open with the Project Officers. It is tracked under **Follow-ups from prototype (v34)**, item 2 *LMS note placement*, on [Process guidebook vs Works — Option B](https://changiairport.atlassian.net/wiki/spaces/TEMPO/pages/19079758139/Process+guidebook+vs+Works+classify+every+blueprint+RR+row+Option+B).

The steps that carried the note stay in Tenancy Journey; they are not in the Projects list:

- Set Up Systems Required for Staff
- Point of Sales Setup

Prototype reference: `LmsJourneyNote` in `src/components/v31/LmsJourneyNote.tsx` (v33 only).
