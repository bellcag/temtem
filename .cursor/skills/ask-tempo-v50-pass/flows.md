# v50 Ask TeMPo flows

File: `4BLwttsXSn0qbNt1i0L9AL` (TeMPo Designs). Screenshot-map nodes are `6253:…`.

## Folders and slot lists

Captures: `screens/ask-tempo-v50/<folder>/`.

| # | Flow | Folder | Slot file(s) |
|---|---|---|---|
| 1 | Open Ask TeMPo AI | `flow-1-open-ask-tempo-ai` | `flow-1-slots.txt` |
| 2 | Ask a question | `flow-2-ask-a-question` | `flow-2-slots.txt`, `flow-2-edit-slots.txt` |
| 3 | Get an answer | `flow-3-get-an-answer` | `flow-3-desktop-slots.txt`, `flow-3-phone-slots.txt` |
| 4 | Manage chats | `flow-4-manage-chats` | `flow-4-slots.txt`, `flow-4b-slots.txt` |
| 5 | Check search accuracy | `flow-5-check-search-accuracy` | `flow-5-slots.txt` |
| 6 | Hide or show the panel | `flow-6-hide-or-show-the-panel` | `flow-6-slots.txt` |

Storage keys on v50: `tempo:v50-chats`, `tempo:v50-chat-list`, `tempo:v50-search-inspector`.

## Demo questions (account menu on `/chat-v50`)

| Kind | Question |
|---|---|
| Normal | What must a Letter of Indemnity say about the work location? |
| FAQ | When are noisy works allowed? |
| Clarification | What hoarding do I need for the fit-out? |
| Conflict | How long do approvals take? |
| Off topic | What's the weather like at T3 today? |
| Not found | Is there overnight parking near our shop? |
| Long / cut-off | What must the Letter of Indemnity include? |
| Checklist | What must a Letter of Indemnity include? |
| Long checklist | What must the Risk Assessment include? |

## v50-only states (must appear in Inventory)

- Home: white tenancy field (not the older permits bar).
- Clarification: advancing on the choice; send when the last answer is in (no separate Submit).
- Thinking: after 3 seconds, keep the clock and only the stages that ran; “Thought for”.
- Flow 2: Try again / Stop generating; **Response was cut off**.
- Thumbs: each thumb stands on its own; thumbs-up has two choices (`Answered My Question`, `I Know What to Do Next`). A lost person cannot score whether the guidance was correct.
- Chat list: Navigation Header / menu-tab rows; **search chats**; **pin**; row menu for delete.
- Officer: search inspector; Flag / download debug log; reason marks are Inputs checkboxes.
- Source chip, one document: desktop hover opens the dark card with View. Phone tap opens that document. Both results are on the map.
- Source chip with `+N`: desktop hover opens the dark card. Carets step through the documents on that chip. View is on every page and opens the document on the card. The caret that cannot move stays quiet. Phone tap opens the Sources sheet for those documents only. The resting `+N` chip is not these screens. Both results are on the map.
- No collapsed-menu scenario on v50 (that capture is skipped).

## Capture one flow

```bash
TEMPO_CUT=v50 PROTO_URL=http://localhost:4202 node scripts/capture-ask-flows-v46.mjs 3
ONLY=k-thumbs TEMPO_CUT=v50 PROTO_URL=http://localhost:4202 node scripts/capture-ask-flows-v46.mjs 1
```

Default `TEMPO_CUT` on the script is v47. Always set `v50`.
