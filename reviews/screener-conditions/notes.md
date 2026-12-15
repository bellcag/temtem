# Screener conditions: chat recap (15 Dec 2026)

Files in this folder:

- `tempo-conditions-prototype.html`: standalone prototype from the screener team. Open it in a browser, or serve it with `python3 -m http.server 8765 --directory reviews/screener-conditions` and go to `http://127.0.0.1:8765/tempo-conditions-prototype.html`.
- `blueprint-questionnaire-gated-backup.csv`: export of the "Questionnaire-gated (Backup)" tab of the Latest Blueprint. The sheet marks it as an older backup. The final permit and step mapping comes from the version Mistral is working on.

## What the prototype is

A Tenancy Work Permit project (sample: Unit 02-14, Terminal 3, Retail). The tenant's questionnaire answers decide which sub-permits are needed. For each sub-permit, the screener pulls the matching clauses out of CAG's Renovation Requirements and rewrites them in plain English.

Each condition row has:

- the plain-English condition
- the clause number (the rule that applies) and the report line (where the screener found it)
- the original screener wording, behind the expand caret
- tags: Needs approval first, Needs action first, Can stop your work, Good to know, Partly covered (overlaps the OneCalendar renovation checklist), Merged (duplicate rules shown once)

Conditions are grouped by phase: Before you start, While working, When you finish, At all times. The tenant confirms that their team and contractors will follow them, and can print an on-site sheet, share with the contractor, or flag a condition.

## What the screener team said

The real screener will also return a set of conditions like these. They do not pass or fail the submission. They are rules to follow.

## Three kinds of output

| | Permits and documents | Checks | Conditions (new) |
|---|---|---|---|
| What it is | What you apply for and submit | Extra tasks you still have to do | Rules to follow while working |
| Examples | Hotwork Permit, Method Statement, Risk Assessment | Ponding test, Gas Leak Test, Ceiling Inspection Sign-Off, Temporary Power Request | No hot work within 3 m of a safety net; cover smoke detectors during isolation |
| Screened? | Yes. Documents can pass or fail | No | No |
| Has an end point? | Yes. Approved in OneCalendar | Yes. IFM, AES or the QP verifies or signs off | No. They apply for as long as the work runs |
| Who acts | Contractor applies | Tenant or contractor, often with IFM or AES | Contractor and workers on site |
| Comes from | Blueprint permit rows ("Permit list item") | Blueprint checklist rows ("Checklist item") | The screener, per permit, from CAG clauses |

A check gets done once. A condition keeps applying. So conditions should not go in the Checks list. They hang off the permit that brings them in. A no-permit project ("Proceed Once the CAG Checks Are Complete") shows no conditions, unless the screener team says some rules apply to every renovation.

## Where this sits in the prototype code

- Result page after the questionnaire: the v37 layout in `src/pages/WorksV28.tsx` (used by `/works-v46` to `/works-v50`). It has a **Permits and Documents** section (Permits to Apply, Documents to Prepare, then Start Screening) and a **Checks** section ("You still need to do these. Screening does not cover them.").
- Headlines: "This Project Needs N Permits and N Checks", "Proceed Once the CAG Checks Are Complete" with the No Permit Required pill, or "You May Proceed with These Works." when nothing is needed.

Ways to add conditions to the result page:

1. Inside each permit: each row under Permits to Apply gets "N conditions to follow", which opens the full list. (Leaning this way.)
2. A third section next to Checks, grouped by permit.
3. Folded into Checks. Not advised: 19 hotwork rules would bury the five project steps.

## Blueprint mapping (backup tab)

- Rows 2–13 are permits. They match the prototype's 12 sub-permits, except the prototype splits Archi Changes and Authority Submission and Approvals into two.
- Rows 14–24 are checks.
- Rows 1 (Confirm Fire Safety Submission Route, officer only) and 4 (Joint Site Inspection) are in neither list.
- Some blueprint descriptions already contain on-site rules (Hotwork: fire patroller standby, 30-minute post-work watch, photo evidence; Fire Alarm Isolation: restore by 1800 hrs). When screener conditions arrive, someone should decide whether the description keeps only how to apply.

## Critique of the conditions list (Hotwork, Before you start)

- "Needs action first" repeats on five rows, so it stops being a signal. Approval and action use the same red.
- "Partly covered" notes are the loudest thing on the row but describe the screener's bookkeeping. Show only the part left to do instead.
- "Also when you finish" hides a second task in a tag. Make it its own row under When you finish.
- Bold blue clause links compete with the content. Report lines are screener metadata and can move into the expand panel.
- Explainer lines are uneven (flashback arrestor has one, fire patroller does not).

Suggested layout:

```
BEFORE YOU START

Get approval first                                    1
  ☐ Work-at-height, lifting or confined-space permit, if the job needs one
    Apply in OneCalendar · 3 working days ahead

Do on the day, before hot work starts                 4
  ☐ Call Fire Station 1                                6541 2526
  ☐ Put up the fire patroller's certificate next to your permit
  ☐ Put up a hot-work warning sign
  ☐ Move anything that can burn away from below the work area

Prepare the work area                                 4
    Cover glass, aluminium panels and tiles
    Protect flammable liquids; hang fire-resistant covers
    Seal the edges of those covers
    Fit flashback arrestors at both ends of gas hoses   ⓘ

WHEN YOU FINISH
  ☐ Call Fire Station 1 to say hot work has finished
```

## Open questions for the screener team

- Are conditions tied to each permit, or to the whole project?
- Does the tenant formally acknowledge them, and does CAG keep a record?
- Will the output include phase (before, during, after) and action tags, or do we add them?
- Does a CAG officer review the screener output before the tenant sees it?
- Do any conditions apply to every renovation, even with no permit?
- What does TE/CP mean?

## Next steps offered

- Compare the 19 hotwork conditions with the blueprint's Hotwork row to find the overlap.
- Build options 1 and 2 into the result page so they can be compared side by side.
