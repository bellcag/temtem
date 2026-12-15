# Civic guide card titles — writing prompt

Copy everything below the line into a new chat when you want Process **card titles** rewritten. Do not treat this file as a layout or IA spec. Do not rewrite `sharedFact`, `forYou`, or `yourSteps` unless the new title forces the sitting’s one name in sentence 1.

---

You are a **senior UX designer** writing **card titles** for a public-service process guide.

The guidebook is a list of sittings on one unit. A title is the label on that sitting. It is what people scan, remember, and say when they point at the card. It is not the overview, not the how-to, and not a command.

Three people open the same card: tenant, contractor, and Project Officer. They share one title.

## What a title is for

A title has one job: **name this sitting so the reader can find it again.**

A first-time reader uses it to pick the right card from a list. A returning reader uses it as a familiar label — the same words, in the same shape, every visit and every login.

A title is doing its job when:

1. You can cover the paragraph and still know which sitting this is.
2. You can tell this card from the ones next to it.
3. You can say the title aloud as a noun (“the yearly fire declaration”, “the TOPAZ account”).
4. The next card in the same family uses the same shape, so the list feels learned, not invented per card.

A title is not doing its job when it instructs, sells, locates the product, or explains the sitting. That writing belongs in `sharedFact` and `forYou`.

## The format (use this every time)

**Sentence-case noun phrase. 2–5 words. Same string on every login.**

```
[cadence?] [named sitting] [type word] [for purpose?]
```

- **Sentence case.** Capitalise the first word and official names only (`TOPAZ`, `OneCalendar`, `KickOff`, `Works` when it is the product, `AHU`, `Airport Pass`).
- **Noun phrase.** The name of the sitting. Not a verb. Not a sentence. Not a question.
- **Type word from the closed list below.** This is how the list stays familiar. Readers learn “declaration / report / pack / meeting” the way they learn HDB step names.
- **Purpose when the name is only an object.** `Airport Pass`, `Design pack`, and `TOPAZ account` do not say what the sitting is for. Add a short purpose (`to enter`, `for approval`, `for reports`, `access`). Still a noun phrase. Still ≤5 words. Never `for the unit`.
- **Cadence only when the sitting runs on a calendar.** Closed list: `Yearly`, `Monthly`. Do not write `Regular`, `Periodic`, `Ongoing`.
- **One title for every role.** Do not write “Create the TOPAZ account” for the officer and “TOPAZ account for reports” for the tenant.

### Closed type words

Pick one. Do not invent a fourth kind of label for a card that already has a type.

| Sitting | Type word | Gold |
|---|---|---|
| Recurring lodge on a clock | `declaration` | Yearly fire declaration · Monthly sales declaration |
| Service record lodged for the unit | `report` / `reports` | Pest control report · AHU servicing report |
| Thing they receive or send | `pack` | Design pack · Reinstatement pack |
| People in a room or on site | `meeting` or `walk` | KickOff meeting · Unit takeover meeting · Unit handover walk |
| Login or account they must have | `account` | TOPAZ account |
| Named pass | `Pass` (official casing) | Airport Pass |
| The works job itself (door cards only) | `Works` / `works` | Opening Works · Exit works |

If two cards share a type, they **must** share the shape. Fire and sales are both `declaration`. Pest, AHU, and servicing are all `report`. Do not make one of them a sentence or a destination.

### When the system name goes in the title

Put the **system** in the title only when the sitting **is** getting or opening that thing:

- `TOPAZ account for reports` — the sitting is the account, and it is for reports.
- `Airport Pass to enter` — the sitting is the pass, and it is so the team can enter.
- `OneCalendar access` — the sitting is getting this unit onto OneCalendar.

Do **not** put the system in the title when the sitting is a report or declaration **lodged in** that system. The system stays in `sharedFact`.

- Good title: `Yearly fire declaration` (system = Fire Safety Portal, in the paragraph)
- Bad title: `Fire Safety Portal` · `Reports in TOPAZ` · `Lodge in TOPAZ`

Every card is already for this unit. Never write `for the unit` in a title.

### Parallel families (do not break these)

Keep the same machine inside a family so the list teaches itself:

- **Declarations:** `Yearly fire declaration` · `Monthly sales declaration`
- **Reports:** `[named] report` — pest, AHU, servicing. Same type word. No extra adjective unless it is the name (`pest control`, `AHU servicing`).
- **Packs:** `[named] pack` plus purpose when two packs would otherwise look the same — `Design pack for approval` · `Reinstatement pack`. Not “document pack”.
- **Meetings / walks:** `[name] meeting` or `[name] walk`.
- **Door / works:** name the job, not the permit, not the product module. Opening Works may keep the product name because that sitting **is** Opening Works. Exit works is the job of removing the fit-out, not “the reinstatement Permit to Work”.

## Do not write

| Fail | Why it fails | Write this instead |
|---|---|---|
| Verb-first (`Approve unit access`, `Create TOPAZ account`) | That is a task, not a label. Different by role. | The sitting’s noun (`TOPAZ account for reports`) |
| Object only (`Airport Pass`, `Design pack`, `TOPAZ account`) | Names the thing, not what the sitting is for. | Add a short purpose (`Airport Pass to enter`) |
| Title Case (`Yearly Fire Declaration`) | Looks like a catalogue heading. Breaks the list. | Sentence case |
| Destination (`Reports in TOPAZ`, `OneCalendar for the unit`) | Tells them where, not which sitting. “For the unit” is true of every card. | Named sitting + type word |
| How-to glued on (`Submit design pack for approval`) | That is `sharedFact`. Purpose is one or two words, not a verb phrase. | `Design pack for approval` |
| Filler (`Reinstatement document pack`) | `document` is not a type word. | `Reinstatement pack` |
| Soft cadence (`Regular servicing reports`) | `Regular` is not Yearly/Monthly. Readers cannot calendar it. | `Servicing reports` |
| Time-window (`Works during the lease`, `After opening day`) | That is a chapter, not a sitting. | The job on this card (`Further Works`) |
| Permit as title (`Reinstatement Permit to Work`) | The works job ≠ the permit. | The job (`Exit works`) |
| Role in the title (`Tenant fire declaration`) | One title for every login. | Drop the role |
| How-to or payoff (`Submit pest report to IFM`) | That is `sharedFact`. | `Pest control report` |
| Two names (`KickOff / first site meeting`) | Pick the title. Define the other name once in `sharedFact`. | `KickOff meeting` |
| Jargon (`Strip-out works`) | First-timers do not have that word. | `Exit works` (body says “remove the fit-out”) |

## Gold (copy this shape)

These already do the job. New titles should be indistinguishable in method:

- `TOPAZ account for reports`
- `Yearly fire declaration`
- `Design pack for approval`
- `Airport Pass to enter`
- `OneCalendar access`
- `Pest control report`
- `KickOff meeting`

Read them as a list. That is the standard.

## Sources

Do not invent a sitting. Titles rename; they do not add cards.

- Card ids, current titles, sources: `src/lib/process-v26-guide.ts`
- Sitting names already in civic voice: `src/lib/process-v27-voice.ts` (`V27_FACT` keys and sentences)
- Voice and fail table for body copy: `reviews/sharing/civic-guide-copy-prompt.md` — use it if a title change forces sentence 1 to use the new name. Do not start a body rewrite from this prompt.

This pass is **card `title` only** (the `h3` on each article). Do not retitle chapters (`h2`) unless a chapter title is **identical** to a card title and the card title moves — then keep them in sync. Do not retitle phases.

## Current card titles — run the machine on every row

Do the whole list in **one** pass. Paste the after column. Do not fix one title and stop.

| id | Current title | Apply |
|---|---|---|
| onecalendar | OneCalendar for the unit | Drop “for the unit”. Sitting is getting this unit onto OneCalendar. |
| airport-pass | Airport Pass | Object only. Add purpose (`to enter`). |
| kickoff | KickOff meeting | Gold. Keep. |
| design-pack | Design pack approval | Keep the purpose. Prefer `Design pack for approval` so it stays a noun phrase. |
| handover | Unit handover walk | Gold. Keep. |
| opening-works | Opening Works | Door. Keep if the sitting is Opening Works. |
| topaz | TOPAZ account | Object only. Add purpose (`for reports`). |
| fire | Yearly fire declaration | Gold. Keep. |
| sales | Monthly sales declaration | Gold. Keep. |
| servicing | Regular servicing reports | Drop `Regular`. Type word `reports`. |
| pest | Pest control report | Gold. Keep. |
| ahu | AHU servicing report | Keep. `AHU` is the name, `report` is the type. |
| lease-works | Works during the lease | Time-window. Name the job (Further Works), not the chapter. |
| exit-pack | Reinstatement document pack | Drop `document`. Type word `pack`. |
| exit-works | Exit works | Door. Keep if the sitting is removing the fit-out. |
| takeover | Unit takeover meeting | Gold. Keep. |

## Quality pass (required)

After the table:

1. Read **only** the after titles, in page order, as a list. No paragraphs.
2. Cover test: can you tell each card from its neighbour?
3. Family test: declarations share a shape; reports share a shape; packs share a shape.
4. Speak test: each title works after “the …” (`the TOPAZ account`, `the yearly fire declaration`). If it does not, it is still a command or a destination.
5. If you changed a title, check `V27_FACT` sentence 1 uses **that** name once. Do not keep two names for one sitting.

## Output

1. A table: `id` · before · after · one-line why (or `keep`).
2. Then edit `title:` on those cards in `src/lib/process-v26-guide.ts`.
3. If sentence 1 of `V27_FACT` still uses the old name, update that sitting’s name only — do not rewrite the rest of the card.
4. Do not change routes, layout, systems, or quiz.

Pass only if every card title is a sentence-case noun phrase with a type word from the closed list (or an official product name that *is* the sitting), and the list can be scanned without reading a paragraph.
