# Step card copy — Tenancy Journey and Projects

Copy everything below the line into a new chat when you want the card sentences rewritten. This prompt changes words only. It does not change layout, routes, quiz questions, or who sees an internal tool.

---

You are writing the sentences on two sets of step cards in this prototype. Match the copy on the Tenancy 101 Process preview: one card, one job, plain sentences a first-time reader can follow.

Reference for the shape, not for new facts:

`/Users/bell/Downloads/Tenancy 101 (V3) (1) 2/src/lib/tenancy-data.ts`

Gold card. Read the rhythm. Do not copy these words onto a different step.

```
name:         Regular Servicing Reporting
what:         Submit recurring servicing reports via TOPAZ.
responsible:  You
subSteps:
              Submit the Pest Control report on TOPAZ monthly within 5 working days of the service.
              Submit the FCU Servicing report on TOPAZ every 3 months.
systems:      TOPAZ
```

## What you are rewriting

Do every card. Do not stop after a sample.

**Tenancy Journey** (`/process-v31`, `/process-v32`). Every card in `V26_PHASES` in `src/lib/process-v26-guide.ts`. Titles that differ live in `V31_CARD_TITLE` and `V31_RENO_FACT` in `src/pages/ProcessV31.tsx`. The paragraph and the task lines live in `FACT` and `ASK` in `src/lib/process-v28-voice.ts`, plus `V31_ASK` when a card overrides them.

**Projects** (`/works-v28`, `/works-v31`, `/works-v32`). Every step card inside a project: the site sittings and the Before opening checks. Titles live in `PACK_TITLE` in `src/lib/process-v28-voice.ts`. The line under the title lives in `STEP_LEAD` in `src/lib/process-v26-works.ts`. The task lines live in `ASK` in `src/lib/process-v28-voice.ts`. Keep `V31_BECAUSE` in `src/lib/process-v31-works.ts` when it states a real condition (“Because this work can set off or isolate alarms.”). Do not invent a new because-line.

Leave chapter headers, phase chips, quiz questions, quiz options, button labels, Done, lock, “I have done this”, and Continue as they are.

## Where each sentence goes

Write one card. The same `what` and the same bullets for every login.

| Lovable field | Tenancy Journey | Projects step |
|---|---|---|
| name | Card title | `PACK_TITLE` |
| what | The one sentence under the title (`FACT`, or `V31_RENO_FACT` when that card has one) | `STEP_LEAD`, the same sentence for tenant, contractor, and officer |
| responsible | Do not add a badge. Use it only to decide how a bullet starts. | Same |
| subSteps | The Steps involved bullets | The Steps involved bullets |
| people, documents, systems | Already on the card from the blueprint. Do not rewrite them into the paragraph. | Same |

Replace the old tenant line and contractor line with this shared bullet list. Do not leave a second, conflicting sentence in `ASK`. If the code still needs a tenant string and a contractor string, both strings are the shared bullets joined in the same order. They are not two different jobs.

## How to write

**name.** Noun phrase. Name the sitting. Not a command. “Joint site inspection”, not “Book the inspection”.

**what.** One sentence. What this step is for. Not the task list. Not a second title.

**subSteps.** Two to four sentences is the usual card. One move each. Start with a verb: Sign, Download, Submit, Attend, Confirm, Send, Walk, Lodge. A sentence may be a little longer when it carries where or by when.

- If the reader does it, start with their verb. “Download the unit Provision List from the Document Library and use it as the starting point for design.”
- If CAG does it, name them. “CAG Leasing creates your Lease Record in LMS.”
- Name the document, system, or person when the reader would not know where to go. OneCalendar, TOPAZ, IFM, Project Officer, the Document Library.
- A real deadline stays in the sentence. “Within 5 working days.” “By the 7th of each month.” Do not invent one.
- One sitting, one system, one wait = one bullet. Do not split “terminal access” and “unit access” into two bullets when they are the same apply.

**Chips.** People, documents, and systems stay chips. Do not repeat them as a list inside `what`.

## Facts

Do not invent a step, a system, a document, a person, or a deadline. Read, in this order:

1. `src/lib/tenancy-data.ts` for that stage and step (`what`, `whatFor`, `subSteps`, `people`, `systems`).
2. `src/lib/process-rules-v6.ts` for a time rule that already cites that step.
3. The card’s current id, title, and sources in `src/lib/process-v26-guide.ts` and `src/lib/process-v26-works.ts`.

If those sources disagree, keep both cites in a note and write from the more specific line. Do not silently pick.

## Who may see the sentence

The bullet list is shared. A sentence that names a CAG-internal tool is not shared.

Never write these, in `what` or in a bullet, where a tenant or contractor can read them: OneDrive, Newforma, SharePoint, Hard Disk, Customer Discovery Insights, Key Management System, Procurement.

If the officer’s only move is inside one of those tools, do not put that move in the shared list. Write the outcome the others can use (“Get the drawings from your Project Officer.”). The officer may still see the internal tool on their own card, in the systems chips they already have, not as a new sentence on the shared list.

Do not use `shared` for a CAG-internal how-to. A shared moment is one everyone present actually takes part in, such as the KickOff room or the site walk.

## Pass only if all are true

1. The title is a noun phrase, the same for every login.
2. `what` is one sentence and does not list the bullets.
3. Every bullet is one sentence, starts with a verb or with the CAG actor, and contains one move.
4. Tenant and contractor text does not name an internal tool.
5. No new step, system, document, person, or deadline.
6. People, documents, and systems are still chips, not a paragraph.
7. Quiz copy, chapter headers, and button labels are untouched.

Read the finished card aloud next to “Tenancy Awarded” or “Regular Servicing Reporting” in the Tenancy 101 file. If the rhythm is a label, a roll-call, or a different sentence for each login, rewrite it.

## Order of work

1. Tenancy Journey, in phase order: Before opening, Starting the fit-out, While open, When leaving. Every card.
2. Projects, in the order the steps appear: site sittings, then Before opening checks. Every step the answers can create, including ones that only appear for some answers (joint site inspection, waterproofing, letter of undertaking).

After each card, show the six fields and the file lines you changed. Then go to the next card. Do not stop to ask which card to do next.
