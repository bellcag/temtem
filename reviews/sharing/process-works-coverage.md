# Process vs Works — coverage method (no gaps)

Use this to brief engineering and to prompt the next v26 / v27 cut.

**Goal:** Every step in the current blueprint (`src/lib/tenancy-data.ts` `PHASES`) and every sourced Renovation Requirements row (`src/lib/process-rules-v6.ts`) has a **display home**. Nothing in scope is “left on the catalogue floor.”

**Homes (only these):**

| Home | What the user sees |
|---|---|
| **Process card** | Guidebook sitting for this unit. Same title every login. |
| **Folded into an existing Process card** | Same sitting, extra line or resource — not a second rail card. |
| **Process door → Works** | One general entry (Opening Works / Works during the lease / Exit works). Brief what Works is for. Detail lives in the work. |
| **Works group** | Before application / In the application / After submission — only for **this** declared job. |
| **Out of scope** | Must have a written reason (e.g. demo is airside, so WebEpic never applies). |

Quiz never adds, hides, or rewrites Process cards.

v26 and v27 share the card list in `src/lib/process-v26-guide.ts` (`V26_PHASES`). v27 overlay copy is `src/lib/process-v27-voice.ts`. One classification update feeds both previews.

---

## How to classify (the method)

For each blueprint `stage::step`, answer in order. **Stop at the first yes.**

1. **Door?** The step *is* the renovation sitting (IFM briefing / start opening works, later reno, reinstatement PTW).  
   → Process **door** only. Do not also list its child permits on Process.

2. **`whenSlugs` set?** Hidden unless the Planned Works quiz (or a unit feature the quiz already asks) is on.  
   → **Works**. Group: prerequisite / permit / after submission.

3. **Permit or OneCalendar apply/review sitting?** Advisory, named permit type, combined PTW, JSI, QP letter, multi-party review, permissions outside OneCalendar.  
   → **Works** (application or after). Even if `whenSlugs` is empty — these are the Works workflow, not the guidebook.

4. **Close-out of that job?** Site monitoring, as-builts, defects, named tests that only fire when that work happened.  
   → **Works**, after submission.

5. **True for this unit even if this renovation is only paint?** Access, design approval, handover, opening comms (TDT), operate lodgements, exit hand-back, opening/closing paperwork.  
   → **Process card**. Filter by **unit profile only** (terminal, zone, tenancy type, duplex, faces pax, outgoing) — never by quiz.

6. **Access that is not the reno itself?** Airport Pass, hoarding.  
   → Process card, also in the Works-related filter.

If a step fails 1–6, mark **UNCLASSIFIED** and do not ship. Do not guess Works or Process.

**TDT / Opening Announcement & Directory Update** fails 1–4 (no door, no `whenSlugs`, not a PTW, not close-out of a job). It passes 5. Class = **Process card**.

---

## Options for the next update (pick one)

### Option A — Close Process gaps only (smallest product cut)

Add every row in **Process must-add** below as guidebook cards on v26 and v27.  
Keep the three Works doors. Do **not** put permit/test cards on Process.  
Works UI can stay the Wednesday demo (Hot Work + FAI). The **Works must-show** table is the contract for later Works build — Process will not duplicate them.

**Use when:** you want no Process gaps for the PO/dev handoff, without building the full permit catalogue this week.

### Option B — Close Process gaps + Works placement map (recommended for the spec you pass to dev)

Do Option A, **and** attach every **Works must-show** row to a Works group (Before / Application / After) in this file / in data. Prototype may still only *render* the demo pair. Engineering gets an unambiguous “if quiz or unit implies X, show X here.”

**Use when:** dev will ask “where does ceiling / as-builts / JSI go?” and you need the answer in writing now.

### Option C — Full render

Option B, and Works actually renders every implied row (not only Hot Work + FAI).

**Use when:** the prototype must be content-complete in the UI, not only in the spec.

### Option D — Spec only, no card build

Lock this file. Do not edit `V26_PHASES` until you approve titles and folds.

**Use when:** you want to mark the 16 cards (or folds) before anyone writes copy.

---

## Already on Process v26 / v27 (keep)

| Card | Blueprint source | Class |
|---|---|---|
| OneCalendar for the unit | Tenancy Platform Onboarding · Set Up Systems Required for Works and Setup | Process |
| Airport Pass | Renovation · Airport Passes & Hoarding Installation | Works-adjacent |
| KickOff meeting | Pre-Kickoff · Confirmation of Meeting Attendees **and** Kickoff · Requirements & Plan Alignment | Process (two steps, one card) |
| Design pack approval | Design Review · Confirmation of Renovation Plans | Process |
| Unit handover walk | Handover · Site Walkthrough… | Process |
| Opening Works (door) | Renovation · IFM Pre-Renovation Briefing | Door |
| TOPAZ account | Opening · TOPAZ Account Setup | Process |
| Yearly fire declaration | Operations · Annual Fire Safety… | Process |
| Monthly sales declaration | Operations · Monthly Sales Declaration | Process |
| Regular servicing reports | Operations · Regular Servicing Reporting | Process |
| Pest control report | Operations · Pest Control Reporting | Process |
| AHU servicing report | Operations · AHU Servicing Reporting | Process (unit: tenant-maintained AHU) |
| Works during the lease (door) | *(no catalogue step — new door)* | Door |
| Reinstatement document pack | Reinstatement · Unit Documents Gathered & Shared | Process |
| Exit works (door) | Reinstatement · Reinstatement Permit Submission via OneCalendar | Door |
| Unit takeover meeting | Reinstatement · Takeover Meeting | Process |

Doors already carry the **brief** (“Works has the permits this renovation needs…”). That is enough Process coverage for works. Do not also add Hot Work / FAI / ceiling cards on Process.

---

## Process must-add (gaps) — 16 catalogue steps

These pass test 5. They are **not** quiz-gated. They must appear on Process (own card or folded) or be marked out of scope with a reason.

| # | Blueprint step | Suggested title | Phase | Notes |
|---|---|---|---|---|
| 1 | Set Up Systems Required for Staff | Staff in ONE Changi App | Setup | Unit filter: faces travelling pax |
| 2 | Set Up WebEpic Account | WebEpic account | Setup | Unit filter: Landside Concessions. Demo T3 airside → hidden, still classify |
| 3 | Point of Sales Setup | Point of sale | Setup | Retail / F&B |
| 4 | Kickoff Documents Gathered & Shared | Site meeting pack | Setup | Drawings + provision list. Fold into KickOff **or** own card |
| 5 | Onboarding Guidelines Shared | KickOff follow-up pack | Build | Includes **request TDT details** from tenant |
| 6 | Pre-Opening Inspection | IFM pre-opening inspection | Build | Always before trade |
| 7 | Opening Announcement & Directory Update | Store directory listing | Build | **TDT publish.** Officer. Tenant: details / listing goes up |
| 8 | Opening Document Submission | Opening document pack | Operate | |
| 9 | Store Opening & Capex Verification | Store opening and capex | Operate | |
| 10 | Point of Sales Data Reporting | Point of sale summary | Operate | Retail / F&B |
| 11 | Reinstatement Requirements & Plan Alignment | Reinstatement site meeting | Exit | Exit KickOff |
| 12 | Pre-Reinstatement Works | Before reinstatement works | Exit | Directory down, hoarding |
| 13 | Point of Sales Removal | Point of sale removal | Exit | |
| 14 | Pre-Takeover Inspection | IFM pre-takeover inspection | Exit | |
| 15 | Post-Takeover Closure Announcement | Store closure notice | Exit | Mirror of TDT publish |
| 16 | Security Deposit Release & Utility Bill Settlement | Security deposit and utilities | Exit | Officer / Finance; tenant outcome only |

**Fold choices (pick when you implement):**

- **TDT:** one card “Store directory listing” that covers *ask for details* (follow-up pack) + *publish* (opening announcement), **or** two cards (pack vs publish). Prefer **one card** if both are the same sitting for the reader.
- **KickOff pack:** fold onto KickOff meeting (“bring / you get the pack”) **or** keep a pack card so PO retrieve stays officer-only on that card.
- **Closure notice:** own card **or** fold onto takeover / exit pack.

Until these 16 have a home, the guidebook has **gaps**. TDT is #7.

---

## Works must-show — do not put on Process

Show inside the work after the door. Brief on the door only.

### Before application (prerequisite)

- Confirm fire safety submission route  
- Joint site inspection  
- QP assessment / QP letter (when takeover / fire route needs it)  
- BIM (when structural / MEP slugs)  
- Written design approval is already a **Process** card — Works may *name* it as a gate, not copy the whole card

### In the application (permit task)

- Permit advisory / Tenancy Project  
- Combined Permit to Work  
- Each named type **only if** quiz/unit implies it: Hot Work, FAI, ceiling, authority, MEP, extra renovation, T3 / indoor-outdoor / telco cabling, catwalk, Skytrain, airside work, T4 transit  
- Permissions outside OneCalendar  
- Opening FSSD / renovation FSSD when fire-protection slug  
- Reinstatement PTW (exit door’s work)

### After submission (this job)

- Multi-party review (reno and reinstatement)  
- Renovation works & site monitoring  
- Temporary power (no permanent meter)  
- Waterproofing / ponding  
- Fire safety tests, ceiling sign-off, PA, aircon balancing, kitchen fire, gas leak, gas flooding — **only with their slugs** (or treat always-on AES/IFM tests as Process **if** you later decide they are true for every opening; default = Works close-out)  
- As-built upload  
- Defects rectification  
- FSC / MAA / Temporary Fire Permit submit  
- Reinstatement works on site  
- T3 structured cabling disconnect  

Change of Use and High-Level Design Review: quiz/unit slugs → keep off the always-on rail. Show as Process **unit-always-on** only when the unit/quiz condition is already true from **unit profile** (e.g. duplex), not from this job’s ticks.

---

## Renovation Requirements — same homes

RR rows attach to a `stage::step` key. Display them on the **same home** as that step.

- If the step is a Process card → **When** / rules on that card (`process-rules-v6` already does this).  
- If the step is Works-only → rules go on the Works step, not a new Process card.  
- If the RR key does not match a blueprint name (e.g. `Renovation::Pre-Opening Checks and Certifications` vs `Pre-Opening Inspection`), **map it** in a cite table. Do not drop the RR row.

Unmapped RR keys to resolve when you implement (do not leave hanging):

| RR key | Treat as |
|---|---|
| Permit Selection & Document Preparation / Supporting Document Submission | Works · application |
| Renovation::Renovation Works | Works · after · Site monitoring |
| Renovation::Pre-Opening Checks and Certifications | Process · Pre-opening inspection **or** Works close-out — pick one and stick |
| Renovation::Pre-Renovation Works | Works-adjacent / Airport Pass + hoarding + loading |
| Opening::Document Submission | Process · Opening document pack |
| Operations::Staff Reporting & Training | Process · Staff in ONE Changi App |
| Reinstatement::Permit Submission via OneCal 3.0 | Exit works door / Works |
| Reinstatement::Requirements & Plan Alignment | Process · Reinstatement site meeting |

---

## What you say to engineering

1. Classify with the six questions. First yes wins.  
2. Process shows always-on unit sittings + three Works doors + Airport Pass.  
3. Works shows only this job’s prerequisites, permits, and close-out.  
4. The 16 Process must-add rows are in-scope gaps today; TDT is one of them.  
5. The Works must-show list is in scope for Works, **not** for more Process cards.  
6. Copy still comes from blueprint `what` / `whatFor` / `subSteps` / `alsoText` and RR timings. Civic voice: sitting + payoff. No CAG-internal tools on tenant/contractor.

---

## Prompt stub (paste when you want the build)

```
Update Process v26 and v27 using reviews/sharing/process-works-coverage.md.

Pick Option A / B / C.

- Add every Process must-add that is not already a card. Use civic-guide-copy-prompt.md for copy.
- Do not add Works must-show rows as Process cards. They stay behind Opening Works / lease / Exit works.
- Classify TDT as Process (Store directory listing). Not quiz-gated.
- Keep V26_PHASES as the one card list. v27 voice overlay only.
- Do not touch live v24 /process.
```
