# V26 AI extraction rules

When Renovation Requirements, the Tenant–Contractor Kit, or other source documents change, regenerate **affected** steps and quiz questions. Keep this information architecture. Do not output a single linear list of every conditional card.

| Class | Goes to | Signals |
|---|---|---|
| Generalized process guidance | Process card | True for this unit regardless of this renovation (access, design approval, handover, operate declarations, exit hand-back). |
| Unit-specific always-on | Process card, filtered by unit profile only | Terminal, tenancy type, zone, duplex — never by quiz. |
| High-level works entry | Process door only | “Opening works”, “Works during the lease”, “Exit works”. |
| Standalone works-adjacent | Process card, not inside a work | Airport Pass, other access that is not the renovation itself. |
| Work-specific / quiz-dependent | Works record only | Ceiling, roof, structural, fire, hot work, extra permits, JSI-if, BIM-if, QP-if. |
| Prerequisite | Works, before OneCalendar | Design clearance, fire route, JSI, QP, BIM. |
| Permit task | Works, application group | Only permits implied by declared work. |
| Post-submission | Works, after application | Review, issue, site monitoring, close-out of **that** work. |

## Split examples

- **Airport Pass** stays a Process access step. It is not a child of Opening Works.
- **IFM pre-renovation briefing / KickOff** is the entry into Opening Works, not a third module.
- **Hot Work** and **Fire alarm isolation** sit inside the work, under the application group. JSI sits in prerequisites when isolation / ceiling / roof-style work is declared.
- **OneCalendar** is the named submission destination on the permit-application step. It is not a new IA hop.

## Process card facts — source of truth

Every guidebook card field must come from the current blueprint (`tenancy-data` PHASES) or Renovation Requirements (`process-rules-v6`). Do not invent wait states, “your move” chips, or who-depends-on-whom.

| Card field | Source |
|---|---|
| What this is | Blueprint `whatFor[role]`, else `what`. One lead. Do not also list it under You |
| You | Extra `subSteps` this reader **does** that are not already in the lead. `audience` alone is not enough — skip lines written as another party’s job (“IFM will…”, “The tenant…”). Omit You if there is no extra action |
| Who | Blueprint `people` only |
| If they ask (officer) | Blueprint `whatFor.tenant` and `whatFor.contractor` |
| When | Renovation Requirements timings for that stage + step |
| Need | Blueprint `systems` (hide CAG-internal from tenant/contractor) + RR / guide documents for that step |

## Quiz is not a Process source

The Planned Works quiz only tells the **contractor** what this renovation needs, inside **Works**. It must never add, hide, or rewrite Process guidebook cards.

## Do not

- Turn each permit type into its own Process rail card.
- Hide or add Process cards after a quiz.
- Mix CAG-internal retrieve (Key Management System, OneDrive, Newforma, SharePoint, Procurement) into tenant or contractor Your Steps.
- Author stance labels (Waiting on… / Your move / For your awareness) that are not in the blueprint or RR.
