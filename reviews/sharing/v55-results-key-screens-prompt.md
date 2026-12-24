# v55 results — key screens prompt

Copy everything below the line into a new chat when you are ready to build the screens.

---

You are adding the **v55 results key screens** to the existing Projects section. The source is the live v55 prototype. The existing frames in that section stay. They are the v37 record.

## Where they go

Figma file **TeMPo Designs** `4BLwttsXSn0qbNt1i0L9AL`, page **└ Projects** `3052:31722`, section **Projects** `5081:172493`.

https://www.figma.com/design/4BLwttsXSn0qbNt1i0L9AL/TeMPo-Designs?node-id=5081-172493

Follow that section’s layout. An overview card sits on the left. Each flow is a black header row: the scenario, then Desktop and Mobile, then the role. Desktop frames use the desktop column’s x. Mobile frames use the mobile column’s x. A new row starts one gap below the taller of the pair. Do not open a new row off to the right, and do not start a new page.

Add one new scenario group in that section for the v55 results. Name it so a reader can tell it from the v37 rows already there. Reuse the section’s header component. Do not draw a second header style.

Leave these frames as they are. Do not edit their copy, and do not swap their components:

- Result: Permit & Inspections Required — desktop `4190:130345`, mobile `4190:130377`, expanded desktop `4190:130877`, expanded mobile `4190:130910`
- Result: Permit & Inspections Not Required — desktop `4190:130386`, mobile `4190:130416`
- Project Steps — desktop `4190:130545`, mobile `4190:130575`
- See What’s Required — desktop `4190:130584`, mobile `4190:130617`
- Completed Project — desktop `4190:130464`, mobile `4190:130494`

## How to build

Load and follow `.cursor/skills/tempo-key-screens/SKILL.md`, including `figma-use` and `figma-generate-design`, before the first write. The last action is the ship audit in `.cursor/skills/tempo-key-screens/ship-audit.md` on every page frame and every new set. The reply quotes `leftoverCount` for spacing and for text. Zero only.

Build from the live page, not by cloning a v37 frame and changing the strings. Search TeMPo `_Atoms` and `_Components` first, then the connected Runway libraries. A block that repeats is one set with `Format=Desktop|Mobile` and a `State` for each real change. Put new sets in a components section next to these screens. The only raw frame on a screen is one unpainted `Main`. Bind padding, gap, and radius to Foundational Layout tokens, and text to Foundational text styles. The prototype’s `--radius-2xl` is 16px, and 16px in the library is `Radius/radius-lg`.

Desktop is 1440 wide. Mobile is one viewport, 402×874. Do not grow the phone frame to the scroll height. A long list clips the way the existing expanded results frames clip, and the note says what Expand or scroll opens.

Read the JSX tag before placing a control. A `<button>` is Buttons. Purple words are not a text link. A count joined with `·` is its own text node. The title stays bold. On v55 the dot and the count on a card head are bold grey.

## Source

Source branch **v51**, commit `544801f`, is pushed. Local prototype: `http://localhost:4202`. If localhost is not running, use the published cut: `https://bellcag.github.io/temtem/v55/`. Read the live page you open. Do not build from an older crop.

Sign in as **BuildRight Contractors Pte Ltd**.

The permit project is **Restaurant Takeover & Full Refit**, Tory Burch, T3-AS-114. Open it from the account menu: **Projects** → **Full renovation · mixed documents**. Then open that project.

Direct results, after that story is on:

`/works-v55?work=v34-scope-every-u-301&tab=answers&result=scope`

Published:

`https://bellcag.github.io/temtem/v55/works-v55?work=v34-scope-every-u-301&tab=answers&result=scope`

Full Guide:

`/works-v55?work=v34-scope-every-u-301&tab=answers&result=steps`

Store Opening is the account-menu story **No permit needed**. Do not assume a work id. If a direct URL returns the Projects list, the work is not in the current seed. Open it from that story.

Completed is **Store Renovation**, opened from the account-menu story **Past projects**.

Do not change v50–v54. Do not restore the reverted accordion or the jump tiles. Do not change the prototype except the one crash named below.

## What the live v55 page shows

Open each route and write the list from the DOM before drawing. These are the differences from the v37 frames:

- The summary is **This Project Needs 13 Permits and 9 Checks, with 1126 Guidelines to Refer To**. The v37 line “1 Permit and 2 Checks” is not this screen.
- **Print** sits on the results card header, opposite the summary. The button uses the draft Print icon after the label (`src/assets/figma/print-outline.svg`). The official Iconography glyph is still pending review. Use the icon the page that is open shows. Do not invent an icon.
- **Edit Scope** stays in the page header, with its existing icon. A tenant or officer sees **View Scope**, with its existing icon.
- **Permits and Documents**, **Other Submissions & Approvals**, and **Guidelines** are three cards. Permits to Apply and Documents to Prepare sit inside the first. Each head is 16px bold. Every head except Permits and Documents puts its count on the head as `·` plus a bold grey number: 13, 39, 9, and 1126.
- The Guidelines lead is **What to follow before, during and after the renovation.** Under it are the Runway DLS tabs (`src/components/dls/Tabs.tsx`): **Before renovation** 148, **During renovation** 715, **After renovation** 263. On a phone they read Before, During, and After. The selected tab’s count is purple; the others are grey. The page starts on Before.
- Guideline groups by tab. Before: Every job: site rules (146), Fire safety and hot work (2). During: eight groups, all closed to start. After: Finishing and running your unit (263).
- Guideline group titles and their counts are 14px bold, the same size as the rows in Other Submissions & Approvals, and centred on the icon. A group heading is 48px high, with 8px above and below the 32px icon.
- In a guideline row, the number, the count, and the arrow are centred against the title and its source line.
- Sources are written in words, with no § sign. A closed row says “Renovation Requirements, Section 3.5”. Renovation and Handover of Premises has no line under its title; the guidelines inside it still name the Tenant-Contractor Kit. A line inside an opened section says “Renovation Requirements, Section 3.5.1, page 23”.
- Permit names, document names, check titles, and guideline section titles are 14px bold. The v37 frames keep permit names regular.
- The permit print preview scrolls. Use the Runway Scroll bar (Inputs & Selections) at its 25% length on the right edge of the sheet body. The no-permit print preview fits, so it has none.
- The Guidelines card head stays Story-Read. Each guideline group head uses its own glyph: Finishing and running your unit uses draft Key; Every job: site rules uses Tool; Fire safety and hot work uses Fire Alarm; Electrical and metering uses Flash-On; Walls, ceiling, floor, shopfront uses Marketplace; Cabling, CCTV, PA, wireless uses CCTV; Plumbing, water and gas uses draft Droplet; Air-con and ventilation uses draft Fan; Events uses Attraction-Events. Official Iconography glyphs for Key, Droplet, and Fan are still pending review. Use the icon the page shows. Do not invent an icon.
- Guidelines open on the page. A tap expands the wording under that section. There is no guideline modal. The opened panel is `border-t border-grey-100`, white fill, and padding.
- The twelve sections that apply only in some cases sit in the main guideline groups. Each keeps its own line, such as “If you install an auto door.” There is no **Show 12 Sections That May Apply** control, and no dashed May Apply cards.
- The screening bar stays: the note, and **Start Screening** for the contractor. A tenant or officer sees **View Screening** and a different pack lead. They do not get their own frames unless the layout changes. The note on the contractor screen says who else sees it, and that an officer sees 10 checks while the contractor sees 9.
- Full Guide is one card per check. Each card is the JourneyStep layout: the index, the title, the bullets, People Involved, Documents, and the required-because band. The contractor sees 9 cards, starting with **Qualified Person Endorsed Letter of Undertaking**. The lead is **A guide for this project. These steps are not tracked.** There is no **See What’s Required**. Do not draw that control, and do not draw the old permit-step cards.

## Screens to add

Each row is desktop and mobile, contractor, unless a note says otherwise.

**Permit required.** Restaurant Takeover & Full Refit.

1. Default. Lists collapsed. Guidelines closed, on the Before tab.
2. One document’s requirements open. This is the Expanded state the current section already uses. Guidelines shows the Before tab.
3. Guidelines expanded on the During tab, with all eight groups closed.
4. Guidelines expanded on the After tab, with After Completion of Work open and its wording on the page.
5. Print preview open. The sheet is the full results: permits, documents, checks, then the guideline wording under before, during, and after, with the source on each line. The sheet title is **Print preview**. Desktop is the centered sheet. Mobile is the bottom sheet. The Print control on the sheet stays disabled until the guidelines have loaded. Do not capture it while the page still says Loading.

**No permit.** Store Opening, from the account menu.

6. The live no-permit results, desktop and mobile. The heading is **You May Proceed with These Works.** Print is on this page too. The print preview shows **Guidelines · 0**. That is the live page: draw 0 and say so in the note. The preview layout differs from the permit sheet, so add those print-preview frames.

**Full Guide.**

7. The check cards, desktop and mobile. The old Project Steps frames and the See What’s Required frames stay untouched. These new frames replace them for v55.

**Completed.** Store Renovation, from Past projects.

8. Desktop and mobile of the live past page. Opening it currently crashes: `packCountClass` is used in `V37PastReady` and is only defined in `V37ScopeReady` (`src/pages/WorksV28.tsx`). Define that class on the past page the same way the scoping page defines it, only so the page renders. Do not restyle the past page while fixing it. Then draw what the page actually shows. The past page does not use the v55 results header, so it may still lack Guidelines and Print. If those are absent, the screen matches the page, and the note says they are not on the past project.

## Notes on the canvas

Four notes, and no more than the screen needs.

- The screen starts collapsed: requirements closed, and guidelines closed.
- Print opens the preview. It does not print until the button inside the sheet is used.
- A guideline section opens on the page.
- View Full Guide opens the check cards. Start Screening opens screening. Edit Scope returns to the questions.
- Full Guide has no See What’s Required.
- The contractor creates and screens. The tenant and the officer view. An officer sees one more check.
- Completed starts from Past projects. Say that on the completed frames.

## Leave alone

Do not redraw the listing, the questionnaire, screening, or submission. Those rows are already in the section.

Do not rewrite the live copy. These lines stay as the page shows them: the FSSD card, and the check-reason lines with no colon — “Required for taking over an existing unit”, “Required for fire protection changes”, “Required for fire safety changes”, “Required for waterproofing works”, “Required for ceiling works”, “Required for cooking with open flames or deep frying”, “Required for LPG gas works”, “Required for units without a permanent meter”, and “Required for units with a server or computer room”. Do not change the guideline counts or the group icons.

Do not publish, and do not commit.
