---
name: ask-tempo-v50-pass
description: >-
  Run the Ask TeMPo AI key-screen loop on the v50 prototype in three
  phases: inventory all six flows, change only the rows the user picks,
  then recapture and update Figma. Use when the user says inventory all
  six Ask TeMPo flows, Fix, reshoot and update Figma, or asks to walk
  v50 chat key screens without one command per flow.
---

# Ask TeMPo v50 pass

Cut is **v50**. Routes are `/home-v50` and `/chat-v50`. Captures go in `screens/ask-tempo-v50/`. Screenshot-map nodes are `6253:…`. Do not open `/chat-v46`, v46 folders, or `5009:…` maps.

This is one agent across all six flows. Do not split by flow. Shared chat pieces (`ChatBody`, answer, rail, sources, debug log) are listed once; flows that reuse them point at that row.

Load [tempo-runway-atom-map](../tempo-runway-atom-map/SKILL.md) for inventory matching. Load [tempo-key-screens](../tempo-key-screens/SKILL.md) only in the reshoot phase, and only for Figma screens you actually update. Prototype edits follow `cag-dls` and the v50 branches in `src/pages/ChatV42.tsx`.

Flow folders, slot files, and v50-only states: [flows.md](flows.md).

## Which phase

| User says | Phase | Stop when |
|---|---|---|
| Inventory all six Ask TeMPo flows | **Inventory** | The table is written. No code, no Figma writes. |
| Fix: … (named rows, or a pasted subset) | **Fix** | Only those rows are in the v50 prototype. Browser-checked. |
| Reshoot and update Figma | **Reshoot** | New PNGs are in `screens/ask-tempo-v50/`, slots filled, flow diagrams updated. |

If the message names a phase and a subset of flows, stay in that phase and that subset. If it names no phase, ask which of the three — do not start Fix.

## Inventory

1. Open live `/home-v50` and `/chat-v50` (desktop 1440 and mobile 402; tenant and officer where they differ). Use the account-menu demo seeds and the questions in [flows.md](flows.md).
2. Open the matching v50 Figma frames (`6253:…` via the slot files). For a key-screen component, open the set, not one variant.
3. For every button, field, chip, and other tappable or labelled control, write one row:

   | Flow | Scenario | Device | Role | Control | Figma shows | DLS / `_Atoms` / `_Components` | Prototype states | Gap |
   |---|---|---|---|---|---|---|---|---|

   Prototype states include empty, typed, thinking, reply, hover, sheet, and the v50-only states in [flows.md](flows.md).
4. Follow what the control opens. A resting picture is not the interaction. Do the action on desktop and on the phone, and write the screen that appears: the card, the next page of that card, the sheet, or the document. That result is its own row, and it is a picture on the flow map. A count on the label (`+1`, `+2`) is a different state from the control with no count. The source chip is the case. One document: desktop hover card with View, phone tap opens that document. `+N`: desktop card says which document you are on, carets move between them, and View on every page opens the document on the card; a phone tap opens the Sources sheet for those documents only. The one-document card does not cover `+N`.
5. Shared controls appear once only when the earlier row followed the same interaction, including the count and what it opens. “Same as Flow *n*” is not allowed for a state that row never opened.
6. Do not edit the prototype or Figma. Offer the table in chat. If the user wants it in Notion, write that page after the table, still with no edits.

## Fix

1. Change only rows the user named. Ignore the rest of the inventory.
2. Edit the v50 path in `ChatV42.tsx` (and Home if the row is the Home ask card). Do not restyle v46–v49.
3. One shared component, one change. A chip used in Flow 3 and Flow 5 is one edit.
4. Verify in the browser on `/chat-v50` (and `/home-v50` when the row is Home): the named state, the other role if it shares the control, desktop and mobile when layout differs. Then stop.

## Reshoot

1. Recapture from the running v50 preview:

   ```bash
   TEMPO_CUT=v50 PROTO_URL=http://localhost:4202 node scripts/capture-ask-flows-v46.mjs
   ```

   Pass a flow number (`1`–`6`) when the user named only some flows. `ONLY=` limits a scenario. Writes `screens/ask-tempo-v50/<flow>/…`.
2. Plan then fill slots (`TEMPO_CUT=v50`):

   ```bash
   node scripts/figma-slot-upload.mjs plan <flow-folder> screens/ask-tempo-v50/<slots.txt>
   ```

   Join each PNG to its node by slot name. Do not zip folder order to the node list. Phone frames stay 402×874; do not FILL a 402 image into a 1440 frame.
3. Update each flow diagram in the left column with [flow-diagram.md](../tempo-key-screens/flow-diagram.md). At most three labelled branches per diamond.
4. If a key screen (not only the screenshot map) must change, follow tempo-key-screens and finish with the ship audit. Quote `leftoverCount`.

## Do not

- Run Fix or Reshoot from Inventory.
- Mark a chip, button, or row done from the resting picture. Open it first.
- Cover a `+N` chip with the one-document hover row.
- Invent screens, demo questions, or a second `ChatBody`.
- Fall back to v46 because a comment or an old skill names it.
- Start a Cursor Automation for this loop.
