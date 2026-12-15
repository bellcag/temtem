# Process V26 — engineering note

**Chat:** Process v26 isolated preview. Do not mix live v24 or v25 work into this thread.

Local routes: `/process-v26`, `/works-v26`.

Standalone live preview: https://bellcag.github.io/temtem/v26/

Live root stays v24 at https://bellcag.github.io/temtem/ — `/process` on root stays v24. `/v25/` stays v25.

When republishing: replace the `/v26/` folder only. Do not overwrite `/`, `/process`, `/v20/`, or `/v25/`.

## What this cut is for

Wednesday concept test with Project Officers. The room should leave able to tell apart:

1. **Process (guidebook)** — same cards and titles for every login. Card facts come from the blueprint (`what`, `whatFor`, audience/`alsoText`, people, systems) and Renovation Requirements (timings, documents). **You** is only an extra action this login does — not a repeat of the lead, and not “IFM will…”. Quiz never changes these cards. Officer **If they ask** is `whatFor` for tenant and contractor on that same card.
2. **Works-related filter** — optional scan filter, off by default for every role. Airport Pass + works doors only.
3. **Works** — a specific renovation record: quiz → draft steps → documents → permit application (screener) → OneCalendar. Neptune: Screener is **inside this work**, not a standalone nav module. This is the contractor’s “what do I apply for, in what order.”

## Demo path

Unit: `T3-AS-114` · Airside F&B.

1. Tenant: `/process-v26?phase=build`
2. Toggle **Works-related**
3. Contractor: open **Opening Works**, tick Hot Work + fire alarm isolation, see the draft immediately
4. Open **Permit application** from that work (attach files). It is a Works step, not a sidenav destination. **Back to this work** returns to the same record. Bare `/screener` in this preview opens the current work’s pack or the Works list.
5. Project Officer: same draft, no lock. Start another work — it is a new dated row and does not overwrite earlier answers.

Works records are flat. Process doors (Opening Works / during lease / Exit) all open that one list. Row title is declared method + date (`Hot Work + isolation · 10 Feb 2026`), not `Works · date`.

List splits **To finish** (next action on the row) from **Earlier** (pack already handed off). Empty Jun shells are not shown — **Start a work** is the only way to begin the next renovation. Two seeded packs sit under Earlier so the room can compare density:

- **10 Feb** — first fit-out. Only Hot Work + isolation.
- **18 Mar** — later reno after opening. Every OneCalendar extra the quiz can fire on this unit (plus Tenancy Project work), so the application pack is the long sitting.

Demo menu **Tenant outlets**: `1 outlet` hides the For picker and binds Sarah to T3-AS-114. `Many outlets · 1 terminal` is T3-AS-114 + T3-AS-208. `Many outlets · airport` is all four Kopi shops.

## Quiz does not re-ask Page Header unit facts

`_Components/PageHeader` already carries `_Atoms/UnitSelection`: **For** + unit number, then chips for **terminal**, **zone**, and **tenancy type**. Those are unit identity. They belong to the selected unit, not to this renovation record.

The v26 quiz therefore does **not** ask:

| Removed question | Why it is not required |
|---|---|
| Which terminal is your unit in? | Terminal chip on the header (`T3`). |
| What kind of business will operate in the unit? | Tenancy chip on the header (`F&B`). Change of use stays a Planned works question. |
| Landside — public area | Zone chip already says Landside. |
| Airside — transit area | Zone chip already says Airside. That is not the same as apron vs transit; see below. |

Still asked, because the header does not show them: apron or baggage area (**Airside units only**), shopfront faces travelling passengers, enclosed rooms, duplex, Landside Concessions, all Planned works, all Unit features.

Saved answers still stamp `terminal` and `trade` from the selected unit so permit logic can read them without a form field.

IFM confirmed the provision list does **not** carry unit-feature facts (tenant-maintained AHU, permanent meter). Those quiz hints are removed. Do not point contractors at the provision list for these answers.

## Monday — team discussion list

1. **Landside Concessions question (feasibility)**  
   Quiz still asks: **Is your lease handled by CAG's Landside Concessions team?** Contractor cannot own this. Hint stays “Confirm with PO” until the team decides.  
   Can we drop this question and derive it from the **Project Officer tied to the unit**? POs belong to **LCD**, **ACD**, or **RP**. If the assigned officer’s team is a reliable proxy for who handles the lease, the unit record can carry that team. Feasibility check, not a build: is every unit mapped to one PO / one team? What happens when cover officers sit in another team? Does LCD always mean Landside Concessions lease, or only some LCD officers? Do **not** remove the question until that mapping is confirmed.

2. **Takeover as a works story**  
   Demo **Reset Works → Takeover** means: incoming tenant keeps leftover fit-out. Opening is skipped. One `Works · date` record, as if they are already operating.  
   Confirm with the room: is that a real path we keep (incoming tenant / leftover fit-out, not Exit handover to IFM)? On v26 both First fit-out and Takeover currently reseed the same flat list. Decide whether takeover stays a distinct story, a quiz tick only (**Keeping leftover items from the previous tenant**), or we hide the demo control.

3. **Who owns “this unit” facts vs “this job” facts**  
   The Works quiz currently glues two questionnaires together.  
   **This job** (contractor can usually answer): strip-out, weld, isolation, ceiling, roof, cabling — what this renovation involves.  
   **This unit, always** (unclear owner): duplex, shopfront faces passengers, enclosed rooms, meter, tenant-maintained AHU, Landside Concessions, and similar standing facts. They do not change per work. Asking them on every new row is waste, and a later work can contradict an earlier one.  
   Decide with the room — not a build yet:  
   - Does the **contractor** fill unit facts (they are on site)?  
   - Does the **Project Officer** own them (lease / handover / unit record)?  
   - Can we **prefill or drop** them from a system capability (unit profile, lease, assigned PO team, last answered work)? IFM already said the provision list does **not** carry AHU / meter. Landside Concessions is the same class of question as item 1.  
   Do **not** split the form, move fields onto the unit, or change who can tick until the owner and any automation path are agreed. Pack status (Draft pack / Ready to apply) should follow **this job** ticks only, not whether unit-feature radios are complete.

4. **Unit features vs TOPAZ — do not ask these as renovation-works questions if a system already knows**  
   The Works quiz **Unit features** block (meter, tenant-maintained AHU, open-flame / deep-frying, gas, server room, false ceiling) does not add a OneCalendar permit.  
   **AHU you maintain yourself** exists only to show the tenant’s AHU servicing report in TOPAZ (Operate). Kitchen suppression and TGFS also have later TOPAZ reports. v26 Operate now shows those Process cards again (**TOPAZ account**, **Regular servicing reports**, **Pest control**, **AHU servicing**) so the room can see Process still owns TOPAZ — they are not a Works sitting.  
   Ask the room: can any of these be **derived from a background system** (TOPAZ report list IFM already set up, unit profile, lease / F&B fit-out, last handover) instead of re-asking them on every Works row?  
   Feasibility, not a build. IFM already said the **provision list does not** carry AHU / meter. Do **not** drop the questions or hide the Process TOPAZ cards until the source of truth is agreed.

## Not in this cut

Officer lock, full permit catalogue, opening/exit singleton titles, operate versioning UI, AI extractor, live `/process` swap.
