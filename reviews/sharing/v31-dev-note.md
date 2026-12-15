# Process v31 — note for the dev handover

Paste this into the Jira handoff for Process v31. It is a copy rule, not a layout change.

## Works door copy

Card headers follow the civic title style: a sentence-case noun, 2–5 words, type word `Works`. Do not title the card **Works**. That is the module, and it does not say which sitting this is.

| id | Header |
|---|---|
| `opening-works` | Opening Works |
| `lease-works` | Further Works |
| `exit-works` | Exit works |

Do not write “Works is a renovation before this unit opens”, “after this unit has opened”, or “when this unit is leaving”. A phase does not lock the quiz. More than one works record can open on a phase, including on Starting this renovation. The chapter title already says when.

The paragraph under the header introduces the step and guides the next move. It does not define what Works is.

| id | Intro |
|---|---|
| `opening-works` | This renovation begins on this step. IFM briefs Contractor, then Contractor applies for the Permit to Work in Works. |
| `lease-works` | A further renovation begins on this step. Contractor applies for its Permit to Work in Works. |
| `exit-works` | Removing the fit-out begins on this step. Contractor applies for the reinstatement Permit to Work in OneCalendar. |

Role lines stay on the card under Actions. Do not repeat those in the intro.

Source in the prototype: guide titles in `src/lib/process-v26-guide.ts`, fact in `v31SharedFact` in `src/pages/ProcessV31.tsx`.
