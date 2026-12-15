# Process v33 — note for the dev handover

Paste this into the Jira handoff for Process v33. It is a content and component rule, not a layout change.

## Chip labels: character limit and truncation

Applies to every 24px chip on a step card: **People involved**, **Documents**, **Systems**, and the **Required for** reason tags. Chips are one line and never wrap.

| Rule | Value |
|---|---|
| Authoring limit | **32 characters**, spaces included |
| Font | Lato Bold 12/16, about 5.5px per character |
| Narrowest chip row | 278px (mobile card) |
| Chip chrome | 34px (8px padding each side, 12px icon, 4px gap, 1px border each side) |
| Fits before truncation | about 40 characters |

32 is the writing target. The extra room covers wide letters and capitals, so a label at the limit never truncates on the narrowest card.

### When a label is over the limit

1. **Shorten it at the source first.** A chip names a thing; it does not describe it. Use the system or document name the reader would search for.
2. **If it still does not fit, truncate.** One line, ending in an ellipsis (`…`). Never wrap, and never grow the chip height.
3. **Keep the full name reachable.** Put the full label in `title` (tooltip on hover) and the accessible name. The link target does not change.

Truncation is the safety net, not the fix. Any label truncated in review goes back to content to shorten.

### Known labels over the limit

| Now | Length | Suggested |
|---|---|---|
| Building Maintenance Contractor Joint Site Inspection Booking | 61 | Building Maintenance JSI booking (32) |

### How the prototype does it

- Text inside the chip: `min-w-0 truncate`. The list item is `max-w-full` so the chip can shrink to the row.
- Chip: `title={name}`.
- Code: `ChipLink` in `src/pages/v26-guide-card.tsx`, `AttributeChip` in `src/components/dls/Chip.tsx`.

## Reason tags ("Required for: …")

The band above a conditional step reads **Required for:** followed by one tag per scope answer that added it, e.g. **Required for:** `Fire protection or detection works`.

Each tag must read correctly after "Required for:", so write it as a noun phrase, not a sentence:

| Do | Do not |
|---|---|
| Server room | Unit has a server room |
| False ceiling | Unit has a false ceiling |
| Tenant-maintained air handling unit | You maintain the air handling unit |

A tag must also name the **scope answer**, not the step it adds. If the tag repeats the step title, it explains nothing:

| Step | Do | Do not |
|---|---|---|
| Confirm Fire Safety Submission Route | Exit or escape route changes (Q12) | Fire safety submission |
| Check Change of Use with URA | New use or occupancy type (Q3) | Change of use |

Reason tags follow the same 32-character limit. Source: `REASON_LABEL` in `src/lib/process-v33-feed.ts`.
