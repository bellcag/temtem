# Home + Process v31 — build prompt

Copy everything below the line into a new chat when you are ready to implement.

---

You are implementing **TeMPo v31**: a new isolated cut of Home and Process. Home matches the dashboard frames named **Default**. Process reuses that same Process guide as its phase navigation, then uses a scrollable section filter inside the selected phase.

Work from the **current v30 home** and the **current Process v28** it already opens. Do not rebuild from v29, v24, or the older Process quiz screens in Figma.

## Source design

Figma file **TeMPo Designs** `4BLwttsXSn0qbNt1i0L9AL`, page **└ Dashboard, Useful Links, Contacts** (`5:8`):

- Desktop: `Home/Desktop/Default` `2684:27954`
- Mobile: `Home/Mobile/Default` `2684:28662`
- Process block: `_Components/Home/ProcessGuide` `2681:7479` (`Format=Desktop` is `2681:7394`)

Open both frames before writing UI. Match layout, chrome, and the copy that is actually on those frames. There is no separate Process key screen for this cut. The Process page in that file is an older quiz flow. Do not restyle Process from those frames.

Local starting points:

- Home v30: `/home-v30` (`src/pages/DashboardV30.tsx`)
- Process that v30 opens today: `/process-v28` (`src/pages/ProcessV28.tsx`)

## Isolation

v31 is a side cut. Leave every earlier version working.

- New files only: `src/pages/DashboardV31.tsx`, `src/pages/ProcessV31.tsx`, and v31-only helpers if a shared helper would otherwise have to change.
- New routes only: `/home-v31` and `/process-v31`.
- Add `.cursor/rules/home-v31-isolated.mdc` and `.cursor/rules/process-v31-isolated.mdc`, mirroring the v30 and v28 isolation rules.
- In `src/App.tsx`, add the two routes. Do not change `HOME_LIVE`, `PROCESS_LIVE`, `/home`, or `/process`.
- In `src/components/SideNav.tsx`, add a preview row **Home v31**. Keep **Home v29** and **Home v30**. When the path is `/home-v31` or `/process-v31`, Home and Process in the side nav go to the v31 routes. Other previews keep their current targets.
- Do not edit `Dashboard.tsx`, `DashboardV29.tsx`, `DashboardV30.tsx`, `ProcessV16`–`ProcessV28`, `Works` / `WorksV26`–`WorksV28`, `src/lib/home-cut.ts`, or the v29/v30 phase-card copy.
- Do not publish over `/`, `/home`, `/process`, or `/v16/`–`/v30/`. If asked to publish later, add a new `/v31/` folder only.
- Home v31 phase cards and **View Full Process** open `/process-v31`. Works and document rows may still deep-link to the existing `/works-v28` and `/documents` routes. Do not fork Works unless a v31 screen cannot function without it.
- Keep CAG / Runway tokens, Lato, and existing `src/components/dls/*` atoms. Follow `po-internal-guide.mdc`: never surface OneDrive, Newforma, SharePoint, Hard Disk, Customer Discovery Insights, Key Management System, or Procurement to tenant or contractor.

## Home — match the Default frames

Fork the v30 page, then change the chrome to the Default frames. Keep v30’s unit scope, role behaviour, ask results, and live work/document data. The names in the frames (Air Con Repair, Counter Top Overhaul, False Ceiling Installation, the “2 Active” and “3 Updates” counts) are sample content. Render the real records for the signed-in unit, in that same row anatomy.

Desktop is a 1440 frame. Mobile is a 402 frame. Check both.

Structure, top to bottom:

1. **Lavender wash** behind the page, fading out before the lower cards. Side nav stays the existing app shell. Do not draw a new nav.
2. **Header.** Greeting on the left. On the right, a unit control labeled **For**, the unit name (example on the frame: Kopi & Co. · T3-AS-114), and the three chips already used on Home: terminal, zone, tenancy type (T3, Airside, F&B). Desktop puts this on one row. Mobile stacks the greeting, then **For** and the field, then the chips.
3. **Ask.** A single field, placeholder **Ask about this unit**, sparkle at the left, purple circular send at the right. Under it, the three starter chips are visible without opening a menu:
   - When is the kick-off?
   - Where are the renovation rules?
   - How do I book the joint site inspection?
   Mobile only: under the field, before the chips, the line **This is an AI-powered platform and can make mistakes. Please double-check responses.**
   Submitting still runs the v30 ask/search result. The starters fill the ask the same way they do on v30.
4. **Process.** Section title **Process**. The action is a pill, **View Full Process**, and it opens `/process-v31` on the default phase. This replaces v30’s **See all** text link on this section.
5. **Phase cards.** One bordered grid. Desktop: four columns. Mobile: two by two. Each cell is a link:
   - Purple numbered circle, 1–4
   - Bold name: Before opening, Starting the fit-out, While open, When leaving
   - One sentence, as drawn on the Default frames:
     - Before opening — From tenancy award to permits approved.
     - Starting the fit-out — From site handover to opening day.
     - While open — Day-to-day running of the tenancy.
     - When leaving — From notice of exit to full handback.
   Each card opens `/process-v31?phase=` for that phase (`setup`, `build`, `operate`, `exit`). Do not show Setup, Build, Operate, or Exit. Do not add the second guidance sentence from `reviews/sharing/v30-phase-card-copywriting-spec.md`. That longer copy stays on v29 and v30 only.
6. **Two cards under the guide.** Desktop: side by side. Mobile: stacked.
   - **Works.** Wrench icon, title Works, count badge from the unit’s open works (frame example: 2 Active), subtitle **Renovations for this unit.**, link **See All** to the existing works route. Each row is the work name, the step rail (four dots, current step filled), and the caption already used on v30 (`Step 2 of 4 · Permits and Steps` and the same pattern for other steps).
   - **Recently Updated.** Megaphone icon, title Recently Updated, count badge, subtitle **Guidelines updated for this unit.**, link **See All** to documents. Rows are the v30 “what changed” items in this card chrome: title and one supporting line.

Empty works and empty updates keep a quiet empty line inside the same card. Do not drop the card.

## Process — the guide is the phase navigation

`/process-v31` starts from Process v28: same unit picker, same cards, same role copy, same chapter content, same officer **Who** control, same works doors into `/works-v28`.

Replace the v28 phase chip row (the pills named Before opening, Starting the fit-out, While open, When leaving) with the **same Process guide block as Home**.

- It sits under the page title as the main way to move between phases.
- Four cards, same grid, same numbers, same names, same one-sentence bodies.
- The card for the open phase is the current page (`aria-current="page"`): purple border or purple fill so it reads as selected. The other three stay links.
- Choosing a card sets `phase` and lands on that phase. **View Full Process** on Home does not preselect a later phase; Process opens on Before opening (`setup`) unless the URL already has `phase`.
- Do not keep a second phase chip row beside the cards.

## Process — section filters inside the selected phase

v28 stacks every chapter of the phase on one page. v31 shows one section at a time.

Under the phase cards, render the chapters of the **selected phase only** as a filter row. These are the section titles already in `V26_PHASES` (v28 uses that guide):

| Phase | Sections, in order |
|---|---|
| Before opening (`setup`) | Access for the team · Approving the design |
| Starting the fit-out (`build`) | Collecting the keys · Starting this renovation |
| While open (`operate`) | While the unit is open · Keeping the unit serviced · Starting a further renovation |
| When leaving (`exit`) | Before leaving · Removing the fit-out · Handing the unit back |

Behaviour:

- The row is a toolbar, `aria-label` “Sections”. Each chip is a button or link. The open section is `aria-current="page"` (selected purple chip). The others are unselected.
- Choosing a chip sets `chapter` to that chapter id and shows **only that section**: its heading, its lead, and its cards. The other sections of the same phase are not on the page.
- Default section is the first chapter of the phase. Changing phase resets to that phase’s first section, unless the URL already names a `chapter` that belongs to the new phase.
- Home phase cards deep-link with `phase` only. Process then selects the first section itself.
- **Mobile (under 768px):** one horizontal row, `flex-nowrap`, `overflow-x-auto`, no wrap. Reuse `.process-chip-scroll` (touch scroll, hidden scrollbar). Chips use `shrink-0` so a long title is not crushed. The selected chip stays reachable by scrolling. Padding at the end of the row so the last chip can scroll fully into view.
- **Desktop:** the same chips, in one row. If they fit, they do not need to scroll. If they overflow, they scroll the same way. Selection works at both widths.
- The officer **Who** control stays a separate control under the section row. It filters cards inside the open section. It is not the section switcher. If the selected section has no cards for that person, keep the empty line v28 already uses.
- Drop the v28 guidebook filter button that sits in the phase chip row. The phase cards and the section chips replace it. Do not invent another filter.

Card anatomy, Your Steps, `alsoText`, and internal-system rules stay as they are on v28.

## Done when

- `/home-v31` matches `Home/Desktop/Default` and `Home/Mobile/Default`: wash, For + unit chips, ask field and the three starters, mobile disclaimer, Process grid, View Full Process, Works and Recently Updated cards.
- A phase card on Home opens `/process-v31` on that phase, first section visible.
- On Process, the four guide cards switch phases, and the section chips switch sections inside the phase.
- On a 402px viewport the section chips scroll sideways and do not wrap. Selecting one replaces the section on screen.
- `/home-v30`, `/home-v29`, `/home`, `/process-v28`, and `/process` still render their current pages.
- Side nav preview still lists v29 and v30, and adds v31.
