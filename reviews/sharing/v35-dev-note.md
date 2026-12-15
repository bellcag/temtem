# TeMPo v35 — note for the dev handover

Paste this into the Confluence handover page for v35. It adds to the v34 note (`reviews/sharing/v34-dev-note.md`); where they differ, this note wins.

Applies to step cards in **Tenancy Journey** (`/process-v35`) and **Projects** (`/works-v35`).

## Phase cards show when a step changed

Step changes use the same count tag as the other Home cards (**2 Ongoing**, **4 New**), so updates read the same way everywhere.

| Where | Shows |
|---|---|
| Home, Process card header | **{n} Updated**: how many steps changed in the last 30 days, across all phases |
| Home, Process card phase cards | **Updated {date}** under the phase summary, e.g. *Updated 6 Oct* |
| Tenancy Journey phase picker (tablet and desktop) | **Updated {date}**, same as Home |
| Tenancy Journey Sections sheet (phone) | **Updated {date}** under each phase header's summary |

Tag style, all places: 24px tall, fully rounded, 10px side padding, Lato Bold 12px **Purple 700** on **Purple 100**. On a selected or hovered phase card (Purple 100 fill) the tag turns **White** so it stays visible.

### Rules

- **A change can touch several phases.** Each affected phase shows its own tag with its own newest date. The header count is the number of changed steps, not phases. A step listed in two phases counts once per phase it appears in.
- **30 days**, counted from the publish date, not from this user's last visit.
- **No changes in the window:** the header goes back to the quiet *Updated 13 Oct 2026* note (the date the guide's steps were last added, swapped or removed) and the phase cards show no tag.
- The tag sits under the summary, not beside the name. On a phone the phase cards are two across and too narrow for a tag next to the name.
- Each step needs a publish date and a one-line change note. The note isn't shown yet. Store it so a later step-level tag or the Recently Updated feed can use it.

### How the prototype does it

- Data and window: `V35_STEP_UPDATES`, `V35_UPDATED_DAYS`, `v35PhaseUpdatedOn` and `v35UpdatedStepCount` in `src/lib/process-v35-updates.ts`. Two samples: *Design pack for approval* in Set Up (9 Oct 2026) and *Unit handover walk* in Build (6 Oct 2026).
- Phase tag: `PhaseUpdatedTag` in `src/components/v31/PhaseGuide.tsx`, passed as `updatedOn` to `PhaseBody` from `DesktopPhaseList`, and drawn in the v35 `SheetPhaseList` headers.
- Header count: `V31ProcessSection` (boxed) passes `count` and `countLabel="Updated"` to `HomeSectionHeader`.

## Scope questionnaire: no "Not sure" option

The scope questionnaire (Projects, **Check documents**) no longer offers **Not sure** on any question. Every answer must be one of the listed options, so the steps and documents it adds are always definite.

| Question type | v34 | v35 |
|---|---|---|
| Single choice, e.g. *How long are the renovation works expected to take?* | Options + **Not sure** | Options only |
| Yes / No | Yes, No, **Not sure** | Yes, No |
| Multi-select | Options + **None of the above** + **Not sure** | Options only |

### Rules

- Do not send or accept `not-sure` as a new answer on v35.
- Answers saved earlier as `not-sure` still read back as *Not sure* in the read-only view. In the editable view no option is selected, so the person picks a real answer. Backend: decide whether a saved `not-sure` blocks confirming.
- The lead line no longer says "Not sure is fine — you can clear those at KickOff". It reads: *Tell us what this renovation involves. You can change answers later if the scope changes.*

### How the prototype does it

- `QuizChecklistV28` in `src/components/dls/QuizChecklistV28.tsx`: when `v35` is on, single-choice options drop `NOT_SURE_ID`, yes/no shows only Yes and No, and multi-select drops `NONE_ID` and `NOT_SURE_ID`.
- The question data in `src/lib/process-v28-quiz.ts` is shared with v34 and still lists *Not sure*; v35 filters it at render.

## Step card heading: number badge and title alignment

The step number badge and the title share one centre line, whether the title is one line or wraps. This is the v34 rule, kept for the v35 badge.

| Rule | Value |
|---|---|
| Badge | 24 × 24px circle, **Purple 100** fill, **Purple 700** Lato Bold 12px number, no stroke |
| Title | Lato Bold 16px, **line height 24px** on every line |
| Row | Badge and title top-aligned, 8px gap |
| Badge offset | None. Do not nudge the badge down |

Because the title line height equals the badge height, the badge centre sits on the first line's centre (12px from the top) in both cases:

- **One-line title:** badge and title are centred on each other.
- **Wrapped title:** badge stays beside the first line. Later lines run under the title, not under the badge.

Do not use a 20px title line height with a 2px badge offset. That leaves one-line titles 4px higher than the badge centre.

Checked in the prototype: on "Unit handover walk" and "Opening fit-out", the badge centre and the first-line centre measure the same.

### How the prototype does it

- `GuideStepHeading` in `src/pages/v26-guide-card.tsx`: `matchMark` is on for v34 and v35, so the title uses `leading-6` and the badge wrapper has no top margin.
- v35 badge is drawn inline in `GuideStepHeading`. v34 and earlier use `StepIndexMark` in `src/components/v31/StepIndexMark.tsx`.
