---
name: tempo-runway-atom-map
description: >-
  Inventory one live TeMPo page against TeMPo _Atoms/_Components and connected
  CAG/Runway libraries, then produce a tickable mapping checklist. Use when
  the user names a page, route, or screen to review, map, or link to the
  design library, or mentions atom map, Runway swap, _Atoms, Foundational
  tokens, FilterButton, Tooltip & Coachmark, or the TeMPo Components page.
  Also use it when they ask which DLS icon a control can use, or to look
  through Iconography. That question opens the icon set. It is not answered
  from the rename table or from files in the repo.
  The page is whichever one they name. Do not restyle, change IA, copy, or routes, unless they ask for a tie pass onto DLS or a reference file such as CE AI.
---

# TeMPo ↔ Runway atom mapping

This pass is inventory + mapping only. The page is the one the user names: a route, a file, or the screen in front of them. Review that page. Do not review Login, Home, or Process unless they named that page.

[checklist.md](checklist.md) is a finished pass for Login, the old `/home`, and Process. Do not copy those rows onto a new page. Reuse a name from it only when the same control is actually on the page you are reviewing.

## Do not

- Restyle the app
- Change copy, routes, or IA
- Inventory a page the user did not name
- Invent `_Atoms/Tooltip` — use ➗ Components `Tooltip & Coachmark`
- Invent `_Atoms/FilterIconButton` — use TeMPo `_Atoms/FilterButton` (labelled)
- Invent `_Atoms/DocumentTextButton` — use `_Atoms/Process/LinkRow` + `_Atoms/JSIDetail`
- Flatten a `_Components/` into an atom
- Use Lucide / emoji / custom SVGs when 👻 Iconography has the glyph
- Use Material 3 or iOS/iPadOS kits as product UI (device chrome only: `_Atoms/iOS_StatusBar`, `_Atoms/Safari_iOS_Footer`)
- Invent tokens (no new hex, no new type sizes)
- Treat `#ff4333` as a match — use `Colors/Red Error/400` or `/500`
- Treat `Background overlay` (`621:913`) as the full overlay — it is only the dimmed scrim
- Mark “close enough”. A purple hex without a Foundational colour style is not a match
- Mark **New atom** from a screenshot of the default variant. Read the set’s controls first (see below)

## Sources of truth (in this order)

1. **TeMPo Designs — Components**
   https://www.figma.com/design/4BLwttsXSn0qbNt1i0L9AL/TeMPo-Designs?node-id=5-4
   fileKey `4BLwttsXSn0qbNt1i0L9AL` · node `5:4` (`🧩 Components`)
   Match `_Atoms/...` then `_Components/...` here first. That naming is what later AI/dev work must pick up.

2. **Libraries connected to that file** (`get_libraries` + `search_design_system` with `includeLibraryKeys`). Prefer team libraries.

   | Library | Use for |
   |---|---|
   | 🍎 Foundational Library | Type styles, colour styles / variables, spacing, radius, effects |
   | 👻 Iconography | All icons |
   | ⚙️ Runway Components | Published Runway / CAG components |
   | 🔵 Buttons | Button types, sizes, icon buttons, text buttons |
   | 📥 Inputs & Selections | Search, text field, select, checkbox, radio, chips-as-input |
   | 🍟 Chips (Playground) | Chip variants if Runway has no match |
   | ⬛️ Overlay (Playground) | Sheets, dialogs, dropdowns, tooltips — search first; ➗ Components may already publish the match |
   | 📃 Templates | Page / section templates only if the screen is a template |
   | ➗ Components | Shared CAG components not in Runway (e.g. `Tooltip & Coachmark`, `Modal`, `modal bottom sheet`, `Background overlay`) |

3. Repo skill `cag-dls` and tokens in `src/index.css`. Tokens must stay Foundational / Runway names (`Colors/Purple Primary/600`, Lato, `radius-sm`, `shadow-light-bg`).

## How to match

For every visible control, row, chip, icon, text style, and surface on the named page:

A control that opens a card, a sheet, or a next page is not done at rest. Open it on desktop and on the phone, and record what appears. A count on the label (`+1`) is its own state. The source chip is the case: one document opens a hover card with View on desktop and the document on the phone. `+N` opens a card with carets to move between the documents and View on every page, and on the phone the Sources sheet for those documents. The one-document card is not the `+N` row.

1. Search TeMPo `_Atoms/` then `_Components/` on node `5:4`.
2. If none, search the connected libraries above.
3. On each candidate set, read the property definitions before you decide. Use `get_context_for_code_connect` (or `componentPropertyDefinitions`). A screenshot of the default variant is not the component.
4. A **New atom** is allowed only after that read, and only when the live control still cannot be produced.

### Controls, before New atom

Record every property on the candidate: `VARIANT`, `BOOLEAN`, `TEXT`, `INSTANCE_SWAP`. Then set them in this order:

1. Pick the variant (Size, Style, Status, Type, State).
2. Turn a boolean off or on. A leading icon, status dot, label, hint, or trailing icon that has a boolean is not part of the component. `Icon = false` is still that component.
3. Swap an icon only through an instance-swap property.
4. Override the text.
5. Override a fill or text colour on the instance when no colour property exists. That keeps the component linked. Name the Foundational colour in Notes. A different default colour is not a reason to invent an atom.

What still is not a control (weight, shadow, a close icon that only exists on another variant) goes in Notes. Those leftovers do not by themselves justify a new atom when the structure already matches.

**Ask prompts** (a question such as “What must the LOI say about the work location?”) are the B2B **Buttons/Text Semi-Rounded**, not a Filter Chip and not a new `_Atoms/AskPrompt`.

- Library 🔵 Buttons, set key `70a7de8f099d17290b41bddfa22c6f32ff06b948`
- `Type=Secondary (Colored)`, `Size=md`, `State=Default`
- Leading icon on, trailing icon off. The leading icon is **Icons/Black/Sparkles**, tinted by the button (`Purple Primary/600`)
- Label = the question, one line, Bold 14/18, `Purple Primary/600`
- Box: height 36, padding 12×8, radius 8, fill `Grey/25`, stroke `Purple Primary/300`
- Hover fills `Purple Primary/100` and the label moves to `Purple Primary/500`
- The gradient Sparkles glyph stays on the Thinking row. This button uses the same sparkle shape in the button colour
- A cited source is still Filter Chip. Do not put this button on the source
- **Status Chip** `199:13253` also has `Icon` (it hides the dot). Its statuses are Disabled, Grey, Green, Orange, Red, Blue. A question is this button. A person tag is not Status Chip
- **Person tags** rendered by `AttributeChip` (`src/components/dls/Chip.tsx`) are ➗ Components **Attribute Chip**, `Property=Functional Features`, `Size=sm`. Square 4px corners, `Grey/50`, bold 12px `Grey/700`. Do not swap in Status Chip because both are grey

Every text size, colour, gap, radius, and shadow uses a Foundational name. Every icon names an Iconography glyph. Lucide is not a match.

New components must be built the same way as TeMPo file atoms (`_Atoms/...` sets with variants): Foundational type + Iconography icon + Foundational colour, plus states from Buttons or the closest Runway control.

Code later maps 1:1:

- Figma `_Atoms/Name` → a component that keeps that name
- Figma `_Components/...` → a molecule that **uses** atoms
- Never flatten a `_Components/` into an atom

## What to include

- The named page, and the code that renders it.
- Shell chrome that is on screen with that page (nav, wordmark, mobile bar, user block). Map those rows only. Do not open other modules from the nav.
- States that change what you see: empty, open, error, long text that ellipsizes, desktop and a phone width. Do not change product data to reach a state if that would wipe a demo story. Say which states you could not open.

## Deliverable — one checklist

In chat, unless the user asks for a file.

| # | Element (what the user sees) | Code today (file + component, or “inline in X”) | Figma match (`_Atoms/...` or `_Components/...` + node id) | Library source | Foundational tokens (type, colour, spacing, radius, effect) | Iconography glyph | Status: Reuse · Wrap · New atom · No match | Notes |

Rules:

- One row per distinct element, not per occurrence. Say where it repeats.
- Group by what is on the page (shell, then the page’s own sections).
- **Reuse** only when it is already that library instance. Name the component, the variant, and every boolean, swap, text override, and colour override.
- **Wrap** when a library component can produce the control after the steps in “Controls, before New atom”, and the code is not that instance yet. Notes list each control you change, including booleans turned off.
- **New atom** only after the property read, when no connected component can produce it. Propose `_Atoms/Name` plus the Foundational type, Iconography glyph, and colour. If [checklist.md](checklist.md) already proposed that name for this same control, reuse the name. Do not invent a second name. Notes must name the closest set you rejected and the property that blocked it.
- **No match** when the search and the property read both come back empty. Still propose the `_Atoms/` name and the three foundations.
- If the page hides something, record it as hidden. Do not put it back.

## Method

1. Confirm the page: route, file, and what “done” looks like on screen. If they did not name one, use the page they have open.
2. Figma MCP: `get_metadata` on `5:4`, then `get_design_context` / `get_screenshot` on each atom you map. `search_design_system` scoped with `includeLibraryKeys` from `get_libraries` on `4BLwttsXSn0qbNt1i0L9AL`. For every candidate that might fit, call `get_context_for_code_connect` and apply “Controls, before New atom” before the checklist row is written.
3. Walk that live page in the browser, including the states above.
4. List every control on that page, not only the icons. Two lists, both required:
   - Every name on the `lucide-react` import: where it shows, and the Iconography glyph, or No match. The rename table below is not that list.
   - Every button, chip, field, checkbox, pager, card, and row that is still a `<button>` or a hand-built class list. Name the DLS component that can produce it, or No component. A library icon inside that control does not make the control done. The clarification pager is the case: the caret is `Icons/Black/Caret-Right`, and the control is still a 28px handmade button, not `Buttons/Text Semi-Rounded`.
   A pass that only opens the control someone named, and leaves the other controls off the list, is not done.
5. Produce the checklist. **Stop and wait** for ticks before writing components or restyling.

## Library facts (any page)

1. **Tooltip** — ➗ Components `Tooltip & Coachmark` Type=Tooltip (file `3su4ZawztoMfpioxXkgZP8`, set `199:16201`, Light Top Center `199:16222`). Prefer Mode=Light on Grey/50. Coach Mark is a different type. No `_Atoms/Tooltip`.
2. **Filter** — TeMPo `_Atoms/FilterButton` Format=Desktop `136:8273` (103×44, Filter-Off + word “Filter”) / Format=Mobile `152:23368`. No icon-only variant. No `_Atoms/FilterIconButton`.
3. **Background overlay** `621:913` — scrim only (`#121212` 60% + `backdrop-blur-md`). Not the modal or sheet panel.
4. **Document text button** — `_Atoms/Process/LinkRow` `1261:65427` + `_Atoms/JSIDetail` Type=Link `138:5351` / Type=Text `152:11758`.

## Iconography, when these show up

This table is a rename list. It is not the icon set. A grep of `src/assets`, a local SVG whose group id says `Icons/Black/…`, or a glyph named in an earlier reply is not a search.

When they ask which icon a control can use, or to look through the DLS, open 👻 Iconography before answering:

1. `get_libraries` on `4BLwttsXSn0qbNt1i0L9AL`, then `search_design_system` with that library’s key in `includeLibraryKeys`. Search the control’s job, and search the name of every glyph already on that screen.
2. A glyph already on the screen is a candidate, including one that belongs to the control beside it. Refresh-Restart on Try again is in scope for the follow-up button under it. Leaving it out because another button uses it is the miss.
3. Each option is a link to that component’s node. Say what the node is for. Do not say a glyph is already named for a control unless that control’s component uses it.

| Today | Use |
|---|---|
| Lucide `Menu` / `X` | `Menu-Hamburger` / `Close` |
| Lucide `Eye` / `EyeOff` | `Eye` / `Eye-Hide` |
| Lucide `FileText` / `Search` / `Sparkles` / `ArrowRight` | `File` / `Search` / `Sparkles` / `Caret-Right` |
| Lucide `ChevronDown` | `Caret-Down` |
| Custom or local SVGs (`file`, `filter-off`, `arrow-top`, `link`, `write-forms`, `info`) | `File`, `Filter-Off`, `Arrow-Top`, `Link`, `Write-Forms`, `Information` |

## Tie pass

When the user asks to make a change follow the DLS, then a reference file such as CE AI, write the prototype in the same pass. Do not stop for ticks.

The scope is every control the change added, and the row, chip, banner, or panel that control sits in. Adding a pin to a chat row puts the row in scope. Restyling the menu on that row does not leave the row local.

For each one, in this order:

1. Use the DLS component in `src/components/dls`, or the connected Runway library, including a variant with a boolean turned off.
2. If that library has no component that can produce it, build it from the named component in the reference file. Record the set name and the node id.
3. If neither has it, stop and show a picture of the live control. Do not ship it as a local button and mention it only in the reply.

A parent that already existed is in scope when the change added something inside it. The chat list row is the case: the pin was added to the old 60px button, the button stayed grey, and only the menu was restyled. The match was CE AI `_atoms/chat/Items` (`697:6330`): 60px, padding 12 by 8, radius 8, title 14/18 regular, date 12/16 `Grey/500`, selected and hover `Purple Primary/100`, selected title `Black`. Pinned chats sit under a “Pinned” label. There is no pin glyph on the row.

Do not finish while the page file still imports a Lucide name that Iconography has a glyph for, or while a button, chip, field, checkbox, pager, card, or row on that page is still a hand-built class list that a DLS component can produce. A library icon inside a handmade control is not that component. A control that was not part of this change stays on that list.

## After the checklist

Stop. Wait for ticks. Do not write components or restyle the page until asked. A tie pass, above, is the exception.

When ticks are in and the user asks for **key screens** in Figma, switch to [tempo-key-screens](../tempo-key-screens/SKILL.md).
