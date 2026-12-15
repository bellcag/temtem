# Process V26 — build prompt

Copy everything below the line into a new chat when you are ready to implement. Do not treat the Neptune notes as a spec without the accuracy corrections.

---

You are implementing **TeMPo Process v26**: a lightweight concept prototype of the simplified Works model, for Project Officer testing next Wednesday.

Work from the **current v25 prototype**, not from v24 or earlier quiz-on-the-rail versions.

- Live v25: https://bellcag.github.io/temtem/v25/process?phase=build
- Local v25: `/process-v25` (`src/pages/ProcessV25.tsx`)
- Live root `/` and `/process` stay **v24**. Do not overwrite them.

## Isolation (same pattern as v25)

- New isolated cut only: `src/pages/ProcessV26.tsx`, v26-only helpers, `/process-v26`.
- Do **not** change `ProcessV16`–`ProcessV25`, `/process` (stays v24), or GitHub Pages root.
- When asked to publish later: add a **new folder only** (`/v26/` on `gh-pages`). Leave `/`, `/process`, `/v20/`, `/v25/` untouched.
- Do not fold v26 into `/process` unless explicitly asked to ship it as the live guide.
- Add `.cursor/rules/process-v26-isolated.mdc` mirroring `process-v25-isolated.mdc`.
- Keep CAG / Runway DLS tokens, Lato, existing `src/components/dls/*` atoms. Do not invent a new visual language.
- Follow `po-internal-guide.mdc`: never surface CAG-internal systems (OneDrive, Newforma, SharePoint, Key Management System, Procurement) to tenant or contractor.

This is a **concept test**, not a content-complete product. Prefer a small, understandable example set over exhaustive catalogue coverage.

---

## Accuracy check — do not implement the Neptune notes as written

The notes are directionally right. Several lines describe **older Process versions** or **overstate** what v25 still does.

| Note claim | What is actually true in v25 | What v26 should do |
|---|---|---|
| Process still dumps ~22 conditional reno cards after a quiz | **False.** v25 already strips every `whenSlugs` card from Process (`filterStepsForPlannedWorks`). Quiz is off the rail (`showQuiz = false`). Completing the quiz **does not** hide or add Process cards. | Keep that. The leftover problem is **always-on works cards still sitting in Process** (Permits chapter, PTW pack host, IFM briefing-as-door, Airport Pass mixed into Build), plus a **separate** Works module and Screener module. |
| Quiz is a Process stage-gate; contractors wait for PO lock before seeing useful output | **Half true.** Process is not gated. Works still has **officer lock** (`Lock this list`, `quiz.confirmed`). Contractor/PO can fill and see a result list before lock; tenant cannot see the result list. Lock still reads as an in-system approval gate. | Drop the lock-as-gate. Contractor sees a **draft** result immediately after answering. PO does not have to confirm before the contractor can use the steps. |
| Works is only a homepage shortcut | **True.** `SideNav` has Process, Documents, **Permit Screener**, Useful Links, Contacts. Works is a Home teaser + Process door links to `/works?tool=1&from=v25`. | Put **Works in main nav**. Move Permit Application / Screener **inside** the Works workflow. Do not keep a confusing second module hop. |
| Users need a works-related display filter; contractors should default to a works-focused view | **Not built.** All roles land on the same Process directory. No works-only toggle. | Add the filter / default. Do **not** mutate Process content after the quiz. |
| Multiple work instances already solved | **Partly.** v25 seeds opening + three operate jobs and stores jobs in localStorage. Tool mode still funnels through `ensureToolQuiz` (one shared opening-shaped quiz). Job kinds are still `opening` / `operate` / `exit`. | Keep separate records so works do not overwrite each other. Treat phase as an **entry point**, not as a different workflow. |
| Tenants must not complete the technical quiz | **Already true.** Tenant can read answers; contractor and PO fill. | Keep. Tenants see records and reference info only. |
| Need exhaustive permit catalogue + PO approval + versioning rules in this prototype | **Scope risk the room already flagged.** | Do **not** build the full catalogue, a PO approval product, or a finished archive. Use a small demo set. Record submitted answers per work. Defer exact retention UI. |

Correct count: the catalogue has **~33 `whenSlugs` attachments** (not exactly 22). Many are folded into the PTW pack in the UI. The “22 cards” line is the right **problem** (conditional overload) and the wrong **current UI**.

---

## What v25 already got right — keep

1. **One unit = one Process map.** Unit (and officer unit scope) is the first filter. Work tags never hide a Process card. Role changes Your Steps, not the card set.
2. **Process is a directory.** Doors → chapters → cards. Search hits only names already on this unit’s map.
3. **Quiz is a tool, not a Process step.** Opening Works does not lock Process or create a second Process job.
4. **Tenant cannot declare technical works.** Contractor and PO can fill.
5. **Card anatomy** from the v24 decision log: same title for every role; lead and Your Steps written three times; `alsoText` is outcome/wait, not internal how-to.
6. **PTW types fold into one application sitting** in the data model. Do not explode them back into Process rail cards.

---

## What v26 must change

### 1. Process stays a generalized, unit-specific guidebook

Process shows:

- Non-works steps (access, design approval, handover walk, operate declarations, exit hand-back, etc.).
- Only **high-level works entries** — e.g. **Opening Works** (and later a single “Works during the lease” / “Exit works” entry). These are doors into Works, not a dump of permit types.

Process does **not** show:

- Individual conditional reno cards (ceiling, hot work, FAI, Skytrain, cabling, BIM, QP letter, …).
- A full “Permits to start work” chapter that is really a Works workflow.
- Quiz questions, quiz progress, or officer-lock chrome.

**After the user completes a quiz, Process content does not change.** The user either browses the generalized works entry, or enters a **specific work record** in Works to see tailored steps.

### 2. Filtering model

Two filters only:

1. **Unit** (already exists) — first, required, decides which guidebook this is.
2. **Works-related view** — optional display filter on Process. It does **not** personalize from quiz answers. It only shows the high-level works entries + any always-on access steps the room treats as works-adjacent (see test content).

Role defaults:

- **Contractor** lands in a works-focused view (Works as home, or Process with the works filter on). They mainly need permits, access, and renovation actions.
- **Tenant** and **Project Officer** land on the broader Process. They can toggle to the works-only view, which should approximate the contractor experience.

Do not add more filters (phase × quiz × role × module) in this prototype.

### 3. Works is a first-class area

- Add **Works** to main navigation (not only a Home teaser).
- One connected workflow, no module ping-pong:

  **Work record → Planned Works Quiz → draft personalized steps → document checklist → Permit Application Screener → OneCalendar (as the named next action, not a new IA hop).**

- Permit Screener is **not** a sibling top-level destination in v26. Deep-link it from a Works step such as “Permit application”. You may leave the old `/screener` route working, but do not keep it as a competing nav item in this cut.
- Process doors such as IFM briefing / Opening Works open **this** Works workflow, not a detached quiz page that then sends people back to Process.

### 4. Planned Works Quiz — purpose and access

The quiz declares **this work** (ceiling, roof, structural, fire, hot work, etc.). Combine answers with the logged-in user’s **unit, location, and tenancy type** to choose which work-specific steps and permits apply.

Do **not** re-ask unit identity already on Page Header (`_Atoms/UnitSelection`): terminal, zone (landside vs airside), tenancy type, or unit number. Those come from the selected unit. Stamp them onto the saved answers. Keep asking facts the header does not show (apron on airside units, shopfront, closed rooms, duplex, Landside Concessions, planned works, unit features). See `v26-dev-note.md`.

- **Who fills:** contractor and Project Officer only.
- **Who reads:** tenant can read submitted answers and the existence of the work record. Tenant does not pick technical options and cannot overwrite the contractor’s declaration.
- **When it runs:** opening, operate, and exit are **entry points** (or a quiz answer), not three different products. The underlying Works workflow stays the same: what this contractor must do for **this work**.
- **Output:** a concise works entry on Process; detailed filtered steps only after the user proceeds into that work.

### 5. Draft results — no PO approval gate

Drop the earlier “submit → wait for PO review → lock → then see steps” dependency.

- Contractor sees a **draft** step + permit list **immediately** after answering.
- If answers are wrong, the contractor updates and resubmits the quiz. That is the correction path.
- PO and tenant still **see** the same declared works in their own account. Do **not** build an in-system approval workflow, lock gate, officer-blocked banner, or a print/PDF export.
- You may keep a quiet “submitted” / “draft” status for the record. Do not call it a lock that blocks the contractor.

### 6. Work instances and records

Renovation can happen in setup/build, operate, and exit. Operate or exit may have **more than one** work.

- Each work is its own record: own quiz answers, own derived steps, own document-screening context.
- Filling a new operate work must **not** overwrite opening answers.
- Save submitted answers on each distinct work so a later PO handover can see what was declared and which record it belongs to.
- Routine cleaning is **not** a work record. Major renovation / refurbishment is.
- Versioning (latest active vs historical locked copies) is **unresolved**. For Wednesday: show a list of work records with date + short title + draft/submitted. Do not build a version-diff UI.

Recommended default for the prototype:

- Seed a few dated work rows so the list is obviously multi-instance.
- Every work uses the same title pattern (`Works · {date}`). No opening/exit singleton or special title.
- Starting a work always creates a new record; it never edits an old one in place.

### 7. Works step categorization (use this grouping, not the full catalogue)

Define two kinds of items, then stop.

**Standalone on Process (always-on, not quiz-gated):**

- **Airport Pass** (access — not inside Opening Works).
- High-level **Opening Works** entry (the door).
- Pre-renovation kickoff / IFM briefing as the **entry** to Opening Works, not as a third module.

**Inside a work (only after the user opens that work / finishes the quiz):**

- Prerequisites before OneCalendar (example: design clearance, fire-permit route, JSI, QP docs, BIM if the answers need it).
- Permit application pack (only the permits this quiz selected).
- Follow-up after submission (review, issue, then site works).

**Wednesday test set — do not expand:**

- Opening Works groups **Hot Work** + **Fire alarm isolation** as the example permit pair.
- **Airport Pass** stays a separate access step.
- **JSI** appears only when the answers imply isolation / ceiling / roof-style work (for the demo: when FAI is ticked).
- OneCalendar is the submission destination named on the permit-application step.

Do not render the rest of the permit catalogue (Skytrain, airside-work, MEP, cabling, authority-approval, …) in this prototype even though the quiz questions may still mention them. Unused answers can show “No extra permit for this demo.”

### 8. Permit + screener connection

After the quiz, the work view shows:

1. The **draft steps**, grouped as Before application / In the application / After submission.
2. A **document checklist** for the selected permits (reuse existing supporting-doc data where it already exists).
3. A step **Permit application** that opens the existing Screener **in this work’s context** (required submissions + upload), then points at OneCalendar.

Do not add a Process → Screener → Quiz → Works loop.

### 9. Home and contractor default

- Contractor: Home primary CTA / first destination is **Works** (current or start a work). Process remains available in nav.
- Tenant / PO: Home stays Process doors first. Works is a real nav item, not a quiet teaser only.
- Keep the existing demo role switcher.

---

## AI / content-classification rules (document, do not implement an extractor)

Write `reviews/sharing/v26-ai-extraction-rules.md` as a short developer note. No AI pipeline in the prototype.

When source documents change (Renovation Requirements, Tenant–Contractor Kit, etc.), regenerate **affected** steps and quiz questions, but keep this IA:

| Class | Goes to | Signals |
|---|---|---|
| Generalized process guidance | Process card | True for this unit regardless of this renovation (access, design approval, handover, operate declarations, exit hand-back). |
| Unit-specific always-on | Process card, filtered by unit profile only | Terminal, tenancy type, zone, duplex — never by quiz. |
| High-level works entry | Process door only | “Opening works”, “Works during the lease”, “Exit works”. |
| Standalone works-adjacent | Process card, not inside a work | Airport Pass, other access that is not the renovation itself. |
| Work-specific / quiz-dependent | Works record only | Ceiling, roof, structural, fire, hot work, extra permits, JSI-if, BIM-if, QP-if. |
| Prerequisite | Works, before OneCalendar | Design clearance, fire route, JSI, QP, BIM. |
| Permit task | Works, application group | Only permits implied by declared work. |
| Post-submission | Works, after application | Review, issue, site monitoring, close-out of **that** work. |

Do **not** instruct the model to output a single linear sequence of every conditional card. That is the failure mode v26 is replacing.

---

## Open questions — use these defaults, do not block

| Open | Wednesday default |
|---|---|
| Exact operate-phase versioning / history display | List of records. Newest first. Submitted answers stay on that record. No “latest vs archive” toggle. |
| Who starts a new operate work | Contractor or PO can start. Tenant cannot. |
| Maintenance / cleaning | Not a work. Do not keep v25’s extra Operate “Maintenance works” card unless it is clearly a door into a **renovation** work. |
| Export / print of answers | Dropped. PO and tenant read the same draft in their account. |
| Whether Airport Pass lives under SetUp Access or also appears in the works filter | Show it in **both** the SetUp access chapter **and** the works-only filter, as the example of a standalone works-adjacent step. |
| Full quiz question set | Reuse the v25 checklist questions. Only **hot work** and **fire-alarm-isolation** drive visible demo steps. |

---

## Implementation sketch (keep it small)

Suggested files (names can follow repo conventions):

- `src/pages/ProcessV26.tsx` — fork Process v25; strip remaining always-on works chapters down to high-level doors; add works-view toggle.
- `src/pages/WorksV26.tsx` or a v26 mode on Works — work list, quiz, draft steps, checklist, screener link. No lock CTA.
- `src/lib/process-v26-works.ts` — work records, draft outcome from a tiny mapping table (hot-work → Hot Work permit; fire-alarm-isolation → FAI permit + JSI).
- `src/App.tsx` — `/process-v26`, v26 Works route. Do not change `PROCESS_LIVE`.
- `src/components/SideNav.tsx` — Works in primary nav **only when** the path is a v26 preview, **or** gate the extra item behind a v26 flag so v24 nav stays unchanged. Prefer a v26-only nav tweak over changing the live shell for everyone.
- `reviews/sharing/v26-dev-note.md` — one-pager for the Wednesday room.
- `reviews/sharing/v26-ai-extraction-rules.md` — classification rules above.

Reuse, do not rewrite: `process-v25-quiz.ts`, `QuizChecklistV25`, `tenancy-data` unit profile, existing Screener pages (link in, do not restyle), Runway atoms.

---

## Wednesday test script (this is the acceptance test)

Demo unit: `T3-AS-114` · Airside F&B. Flip roles with **Demo: sign in as**.

1. **Tenant** on Process Build — sees a stable guidebook and an **Opening Works** door. Does **not** see 20+ permit cards. Completing nothing changes the card set.
2. Toggle **works-related view** — fewer cards; Airport Pass remains as a standalone access step; Opening Works remains the door.
3. **Contractor** default — lands works-focused. Opens Opening Works, fills quiz (tick Hot Work + Fire alarm isolation), immediately sees a **draft** list: JSI (before), those two permits (application), review/issue (after). No “waiting for PO to lock.”
4. From **Permit application**, open the screener in this work. Then return to the same work — not to a different module home.
5. **PO** sees the same draft, can edit answers, does not have a lock-to-reveal control. Can open a second operate work without wiping opening answers.
6. **Tenant** can read the submitted answers and the work record, and cannot change the ticks.

If the room understands **Process (general) vs works filter vs contextualized Works workflow**, the prototype has done its job.

---

## Do not

- Rebuild the full permit catalogue or all `whenSlugs` cards.
- Re-introduce quiz chrome, officer lock, or conditional cards on Process.
- Make Process content change after the quiz.
- Add a PO approval product, notifications, or Jira-like workflow.
- Surface CAG-internal tool names to tenant/contractor.
- Restyle Documents, Useful Links, Contacts, or the Screener page itself.
- Touch `/process-v16`–`/process-v25` or publish over `/`, `/process`, `/v20/`, `/v25/`.
- Spend time on exhaustive copy, empty states for every permit, or operate-phase versioning policy.

Minimize information overload. Do not replace it with a new web of conditional modules.
