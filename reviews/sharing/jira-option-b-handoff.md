# Jira — paste this

**Issue type:** Story (or Design handoff)  
**Summary:** Process guidebook vs Works — classify every blueprint + RR row (Option B)

**Labels:** `tempo` `process` `works` `content-ia`  
**Prototype:** v26 + v27 (`V26_PHASES`). Live v24 `/process` stays untouched.

---

## Description

h2. Why

The v26/v27 Process cut is a *small example set*, not a full catalogue. Engineering will ask where each blueprint / Renovation Requirements row displays. This ticket *is* that method. It must leave *no unclassified in-scope row*.

Process = always-on guidebook for *this unit*.  
Works = *this job* (quiz → prerequisites → permits → close-out).  
A Process *door* (Opening Works / Works during the lease / Exit works) is the only Process mention of works detail.

h2. Rule (first yes wins)

# Is it the renovation sitting itself (IFM briefing / start opening works, later reno, reinstatement PTW)? → *Process door only*. Do not also list child permits on Process.
# Does it have {{whenSlugs}}, or is it a permit / JSI / combined PTW / review / close-out of *that* job? → *Works only*. Brief on the door.
# True for this unit even if this renovation is only paint (access, design, handover, *TDT / store listing*, operate lodgements, opening/closing paperwork, exit hand-back)? → *Process card*. Filter by unit profile only — never by quiz.

If a row fails all three, mark UNCLASSIFIED. Do not guess.

h2. Worked examples

* *Store directory listing (TDT / Opening Announcement)* — no {{whenSlugs}}, not a PTW. → *Process card*. Quiz does *not* trigger it.
* *Pre-Opening Inspection* — no {{whenSlugs}}, every unit that opens. → *Process card*.
* *Hot Work / FAI / ceiling* — {{whenSlugs}} / permit. → *Works*, not Process.
* *Airport Pass* — access, not the reno itself. → Process card + Works-related filter.

h2. Already on Process v26/v27 (keep)

OneCalendar; Airport Pass; KickOff meeting (merges attendee confirm + site meeting); Design pack; Unit handover walk; Opening Works *door*; TOPAZ; yearly fire; monthly sales; servicing / pest / AHU reports; Works during the lease *door*; Reinstatement pack; Exit works *door*; Takeover meeting.

h2. Process must-add (gaps) — 16

These are in scope. They must be a Process card or folded into one. *Not* behind the quiz.

# Staff in ONE Changi App (faces travelling pax)
# WebEpic (Landside Concessions — hidden on T3 airside demo, still classify)
# Point of sale setup (Retail / F&B)
# Site meeting pack (or fold onto KickOff)
# KickOff follow-up pack (includes *request TDT details*)
# IFM pre-opening inspection
# *Store directory listing (TDT publish)*
# Opening document pack
# Store opening and capex
# Point of sale summary (Retail / F&B)
# Reinstatement site meeting
# Before reinstatement works
# Point of sale removal
# IFM pre-takeover inspection
# Store closure notice (mirror of TDT)
# Security deposit and utilities

*Fold (UX default unless commented):* one *Store directory listing* card covering ask-for-details + publish. KickOff pack may fold onto KickOff meeting. Closure notice own card or fold onto takeover.

h2. Works placement (do not add these as Process cards)

Door copy stays brief (e.g. “Works has the permits this renovation needs, and what to do next.”).

*Before application:* fire-safety route; JSI; QP assessment / letter when needed; BIM when slugs. Design approval is already a Process card — Works may *name* it as a gate only.

*In the application:* Tenancy Project / advisory; combined PTW; named types *only if* quiz/unit implies them (Hot Work, FAI, ceiling, authority, MEP, extra reno, cabling, catwalk, Skytrain, airside, T4 transit); permissions outside OneCalendar; FSSD when fire-protection slug; reinstatement PTW on the exit work.

*After submission:* multi-party review; site monitoring; temp power if no meter; waterproofing; named tests *with their slugs*; as-builts; defects; FSC/MAA/TFP submit; reinstatement works; T3 cabling disconnect.

Prototype may still *render* only the Wednesday demo (Hot Work + FAI). This table is the contract for the rest.

h2. Sources

* Blueprint: {{src/lib/tenancy-data.ts}} {{PHASES}}
* RR: {{src/lib/process-rules-v6.ts}} — When/rules attach to the *same home* as the step. Map mismatched RR keys (see {{reviews/sharing/process-works-coverage.md}}); do not drop cites.
* Copy: {{reviews/sharing/civic-guide-copy-prompt.md}}
* Card list: {{src/lib/process-v26-guide.ts}} (feeds v26 *and* v27). v27 overlay: {{src/lib/process-v27-voice.ts}}.
* Do not edit live v24 {{/process}}.

h2. Acceptance

* Every {{PHASES}} step and every sourced RR row has a home: Process card | fold | door | Works group | out of scope *with reason*.
* TDT and Pre-Opening Inspection are Process. They do not appear only inside Works.
* No new Process rail cards for Hot Work, FAI, ceiling, or other {{whenSlugs}} permits.
* Quiz does not add/hide/rewrite Process cards.
* Tenant/contractor never see CAG-internal tools (OneDrive, Newforma, SharePoint, KMS, Procurement).
* PO can brief from the same card titles as tenant/contractor.

h2. Out of scope

Full Works UI for every permit type (unless a later ticket takes Option C). Task tracking / overdue. Live v24 rewrite.

---

## Acceptance criteria (Jira checklist)

- [ ] Classification rule documented on this ticket (first yes wins)
- [ ] 16 Process gaps listed; TDT = Process
- [ ] Pre-Opening Inspection = Process
- [ ] Works Before / Application / After map listed; none of those become Process cards
- [ ] RR cite mapping called out (no dropped When)
- [ ] Prototype paths: `/process-v26`, `/process-v27` share `V26_PHASES`
- [ ] v24 `/process` not in this ticket
