# Process guide decision log

Locked model for the sharing: **Process v24** at `/process`.
Source of layout: the React prototype, then Figma atoms from that UI.

---

## In / out of this drop

| In | Out | Demo only — do not build |
|---|---|---|
| Login (`/login`) | Works quiz (`/works`) | Role switcher |
| Home (`/home`) — Process doors first | Application Screener | Reset Works |
| Process guide — search + step cards | Assistant | Microsoft sign-in stub |
| Role views: tenant / contractor / officer | Experiment routes `/process-v16`–`/process-v23` | |
| Unit profile filter (one unit = one map) | Later-renovation inject cards as a product | |

Works may stay as a quiet teaser on Home. It is not this module.

---

## Decisions that replaced the linear guide

We did not start from zero. Most rows **kept** something that already worked.

Read each row left to right:

1. **Already** — still in the product. Do not treat this as the change.
2. **Leftover** — the only problem this row is about.
3. **Change** — what we did about that leftover only.
4. **How that solves it** — why this change, not another, fixes the leftover.

| # | Already (kept) | Leftover problem | Change | How that solves it | Unblocks |
|---|---|---|---|---|---|
| 1 | SetUp / Build / Operate / Exit tabs already hide the other phases. | Inside SetUp, accounts, KickOff, design, and permits still sat in one list. | Split the phase into chapters, then cards. | Better: you open only Permits. You no longer scan accounts and KickOff to reach it. | PM scope. FE `?phase=` |
| 2 | Catalogue stages still exist as data. | Headings like “Pre-Kickoff” are internal names, not how people look for the work. | Use chapter names (e.g. Approving the design). | The heading now matches the job they came to do, not the ops stage name. | UX IA. FE desk grouping |
| 3 | Each login already sees only their cards and lines. Officer sees the full map. Contractor does not. | The line on your card was still written in catalogue / actor voice. | Keep one title. Write lead and Your Steps three times. | Same card, same job — the words are the move that login actually makes. | Copy schema. BE role payload |
| 4 | KickOff and the site walk are truly together. | Internal CAG how-to was tagged `shared`, so tenant and contractor saw it. | Use `shared` only when everyone present does the work. Internal retrieve = officer. | They only see a line if they are in the room, or if something arrives for them — not CAG’s internal retrieve. | SME tagging. BE `audience` |
| 5 | Role already decides your lines. | Hiding a whole step by role made each login’s map look like a different unit. | Keep the step on the map. `hideFrom` only for tenancy / ops that login never does. | All three logins see the same steps for this unit. Only the lines on the card change. | BE filter. UX card set |
| 6 | This unit’s profile can hide a line (duplex, T4, F&B). | “Show everything” listed other units’ rules on this unit. | One unit = one map. Work tags never hide a block. | This page only shows rules for this unit. Other terminals / types stay off it. | BE `tagAppliesToUnit` |
| 7 | Planned works can still say what applies on this job. | The quiz sat on the guide as a step, so people left the cards to fill a form, then came back. | Quiz lives in Works. Process stays the map. | They can keep reading cards without opening a form. The form that filters the job sits next door. | PM later drop. FE `showQuiz=false` |
| 8 | Search can open a card. | Extra PO shortcuts became a second map that could drift from the cards. | Hits and chips are only names already on this unit’s cards. | Search cannot open a place that is not already a card, so it cannot drift from the guide. | FE search. UX chip list |
| 9 | Each step still has a catalogue name in the data. | That name (“Gathered & Shared”) does not say what the card is about. | Card title is 3–5 words, topic only. Meeting title is KickOff meeting. | The title names the topic in plain words. The catalogue name stays in the data for the schema. | Copywriter + AI format |
| 10 | Officer may use CAG-internal tools. | Showing those tool names to tenant or contractor makes the work look like theirs. | Hide those systems from them. They get what arrives / what to wait for. | They never see the internal tool. They see the outcome, so it does not look like their system. | BE system hide. Content QA |
| 11 | Each permit type stays a row for SME review. | Each type looked like its own step. In OneCalendar they go in one sitting. | Fold the types onto the combined application card. | One card matches one OneCalendar sitting. Types stay as pack rows, not extra steps on the rail. | FE `foldPtwPackSteps` |
| 12 | Which cards exist, and who sees them, is clear enough to build. | Waiting for approved sentences would delay the build. | Start the build now. Swap wording later. A new step, or a new system tenant/contractor can see, comes back to UX. | Engineering builds from the keys and rules. Writers change sentences in the content file without a rebuild. | PM sequence. BE content fields |

---

## What engineering implements vs what content fills

**Logic — implement. Do not hardcode sentences.**

- Routes: `/login`, `/home`, `/process?phase=setup|build|operate|exit`
- Role × unit profile → which cards appear
- `audience` / `alsoText` / `hideFrom` / `tag` / `whenSlugs` (store `whenSlugs`; Works uses them later)
- Search: chips from names already on this map; 5 at rest; wrap 2 rows; typed overlay cap 6
- Strip CAG-internal systems for tenant and contractor
- PTW pack fold (types sit on the host card, they are not their own rail items)

**Content — schema cells. Do not bake into components.**

- `title`, `lead.*`, `bullets.*`, `alsoText.*`
- Document display names
- Chapter titles and leads are UX-locked for this drop; treat a change as IA

---

## Card anatomy (locked)

```
title      3–5 words. Same for every role. Topic, not the bullets.
lead       2–4 words. Verb first. Three versions.
Your Steps 4–10 words. That reader’s verb. That reader’s move.
alsoText   Only if this login is not the actor. Outcome / wait / do not chase.
docs       Already on the step. Verb = Read | Download | Open.
systems    Officer may see CAG-internal. Tenant/contractor must not.
people     Login roles who act. “Together” only if truly shared.
```

---

## Content path (parallel to build)

1. UX locks the **set** — which cards, which chapter, who the actor is. That is `content-schema.csv` keys + `chapterId` + `hideFrom`.
2. AI + copywriter fill empty cells with the writer prompt in the sharing brief.
3. SME / Project Officer: is the actor right? is the system right? is a step missing?
4. Stakeholders confirm the **set** (`setDecision`: keep / merge / kill / add). This can still move a ticket.
5. Stakeholders approve **final copies** (`copyStatus`: approved). Wording only.
6. Engineering already shipped against the keys. Copy hot-swaps.

**Hot-swap (not a redesign):** title, lead, bullets, alsoText.

**Redesign (comes back to UX):** new step, merge/split step, new chapter, new role rule, new system shown to tenant or contractor.

---

## Defaults if the room has no time

| Open question | Default |
|---|---|
| Search chip count | 5 at rest, wrap 2 rows, typed cap 6 |
| `whenSlugs` in this drop | Store on the card. Do not hide from the Process rail until Works ships |
| MVP units | Airside F&B + Retail (current `UNITS`) |
| PTW types in the schema | Keep as rows. UI shows them folded into the pack |
| Figma before or after yes | After the room says yes. Prototype stays layout source |
| Who signs the set | SME + PM. Who signs final copies: content owner + PO |
| Works teaser on Home | Stay. Not in the Process build ticket |

---

## Three yeses we need in the room

1. Build this IA (doors → chapters → cards; quiz not on the rail).
2. Ship against the schema (eng does not wait for final prose).
3. Content path as written (set first, final copies second, no IA reopen on wording).
