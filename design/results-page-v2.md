# Results page, second pass

15 Dec 2026. Follows the recap in `reviews/screener-conditions/notes.md`. Design only. The page in the product is still `V37ScopeReady` in `src/pages/WorksV28.tsx` (`/works-v46` to `/works-v50`).

The recap leaned towards putting each permit’s conditions inside that permit row, as “N conditions to follow”. This pass moves the list into its own section. The mock is `design/results-page-conditions-mock.html`.

Condition sentences, clauses, report lines and screener wording come from `reviews/screener-conditions/tempo-conditions-prototype.html`. The hot-work list below is that set, with the recap’s hot-work critique applied.

## 1. Patterns found

Twelve screens and flows. Each link opens the source on Mobbin.

### Starling — “Here’s what you need to know before you apply”

[Screen](https://mobbin.com/screens/353728f1-c56a-4096-9f8b-7312006f6efb?utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp)

Two requirement groups on one result, each with its own job: “To apply you’ll need” and “During your application we’ll ask for”. One primary button after them. “View legal documents” is a quieter text link under that button.

TeMPo can borrow the split. Permits and documents are what you submit. Checks are the other work with an end. Conditions are the rules that keep applying. The screening button stays with the submission. The rules are not the gate in front of it.

### Deel — Deel Card eligibility result

[Screen](https://mobbin.com/screens/735e7dae-7391-4b9c-ac28-755762c09bbb?utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp)

The headline states the outcome. The reasons are a plain list under that headline. “My tasks” sits in a different card.

TeMPo can borrow the separation of outcome, reasons, and tasks. The headline stays “This Project Needs N Permits and N Checks”, “Proceed Once the CAG Checks Are Complete”, or “You May Proceed with These Works.” Conditions do not join that count.

### Vanta — starter guide, and Policies beside it

[Starter guide flow](https://mobbin.com/flows/81f0e7b6-ece8-4f14-8c2a-7bdbf8d045ce?tab=screens&utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp) · [Policies](https://mobbin.com/screens/73a423f9-cc02-4372-9227-1266dd380914?utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp)

The starter guide is groups of tasks, each group with a count (“0 of 4 complete”). Policies are a separate destination in the same product. They are not rows inside a task.

TeMPo can borrow that. Checks stay the task list. Conditions are the policies: their own section, with the count on the section.

### Deputy — documents to submit, and documents to sign

[Screen](https://mobbin.com/screens/c992fba7-8a4b-4aec-8680-9fa1ec3f8d6c?utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp)

“Documents we need from you” and “Documents you need to sign or acknowledge” are separate rows. The verb changes, so the group changes.

TeMPo can borrow the grouping. Applying, doing a one-off check, and following a rule while the work runs are three verbs, so they stay three sections. The sign-or-acknowledge action itself is out of scope here (see what is still open).

### Turo — “Two more steps”

[Screen](https://mobbin.com/screens/d10a03ec-d44f-4890-9446-e6914c2de7f2?utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp)

The first group is open. The long second group is a sibling row with a count (“4 to review”), and it opens as its own list.

TeMPo can borrow the sibling. Twenty hot-work rules are a section with a count on the heading. They are not twenty lines inside the Hotwork Permit row.

### Stripe — billing setup checklist

[Screen](https://mobbin.com/screens/92c629f3-bf5a-49a0-9a6a-4cb187cb1b52?utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp)

Each task is a title plus one line of explanation. One “Continue to Billing” sits after the list. A side link on a row is optional and quiet.

TeMPo can borrow the single action. Start Screening stays the page’s one filled button, in the bar it already uses. A condition row does not grow its own button. A timing or a phone number can sit on the row the way Stripe’s one-line explanation does.

### ElevenLabs — recording requirements

[Screen](https://mobbin.com/screens/54ce336a-373f-4a07-8a4c-f6bd4dcd2d37?utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp)

The row is the rule. Opening it shows the explanation. Closed rows stay one line. There is no status chip on the row.

TeMPo can borrow the quiet row. The closed condition is the plain-English sentence. The explanation, the clause, and the report line open underneath.

### Peerspace — event FAQ

[Screen](https://mobbin.com/screens/e84862ea-cc84-455b-920b-de11692378cb?utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp)

Rules are grouped by category (Food and beverage, Event rules). A category heading is always visible. One group is open; the line inside it is the rule itself.

TeMPo can borrow the category headings for the phases the prototype already uses: Before you start, While working, When you finish, At all times.

### Etsy — policy settings

[Screen](https://mobbin.com/screens/b377022c-aec7-496f-99fa-bcb8884706d5?utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp)

Returns, Cancellations, Privacy and Fixed policies are separate categories. The row is one plain sentence. The source (“returns and exchanges”) is a link inside that sentence, not a second headline.

TeMPo can borrow the plain sentence as the thing you read. The clause is a reference in the panel, not a bold link beside the rule.

### Remote — W-8BEN supporting document

[Screen](https://mobbin.com/screens/f0c3d879-3f3a-407c-9a88-3ab715454bbe?utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp)

The document name is the row. “Learn more about the W-8BEN tax form” is a text link under it. Save & continue is the only filled button, under the card.

TeMPo can borrow the placement of the source. Clause number and report line are text in the expand panel. They are not links on the closed row.

### User Interviews — screener result

[Screen](https://mobbin.com/screens/f9945ef9-0f8a-40f8-86c8-7aae495bd9d7?utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp)

The closed row is the question. The screener’s reading of the answer (“Good (accept)”) is inside the expand.

TeMPo can borrow that for screener metadata. Original wording, the overlap note, and an explainer such as the flashback-arrestor line live in the panel.

### Binance — qualifying questions, then the trade screen

[Flow](https://mobbin.com/flows/fc1678a4-e47d-4e72-89d0-9fcd3651ad4a?tab=screens&utm_source=cursor&utm_medium=ai-assistant&utm_source_platform=mcp)

The quiz is a gate you pass. On the next screen the rule that keeps applying is one quiet line (“This token is subjected to high volatility”), not a checklist you tick.

TeMPo can borrow the difference between a quiz result and an ongoing rule. Conditions are sentences you follow for as long as the work runs. They do not join the Checks list, and they do not wear a warning chip on every row.

## 2. Page structure and order

Scroll order inside the same white card `V37ScopeReady` already uses:

1. **Pill and headline.** Unchanged formulas, below.
2. **Permits and Documents.** Unchanged: Permits to Apply, then Documents to Prepare. This is what you apply for and submit. Screening passes or fails these files.
3. **Checks.** Unchanged. One-off tasks. The lead stays “You still need to do these. Screening does not cover them.” On a no-permit project the lead stays “You still need to do these at CAG, even without a permit.” View Full Guide stays at the bottom of this block.
4. **Conditions.** New. Only when the screener returned at least one condition. Rules to follow while the work runs. Screening does not pass or fail them. They have no end point, so they sit after the two lists that do.
5. **The fixed bar.** Unchanged, and still fixed to the bottom of the page. Permit project: “This doesn’t submit. **You apply in OneCalendar**” and Start Screening (or View Screening when this person cannot edit). No-permit project that has checks: “Complete the CAG checks for this project” and View Full Guide. “You May Proceed with These Works.” has no bar.

The bar stays fixed so a long Conditions list does not push Start Screening off the page. Starling puts the primary button after the requirement groups and the legal link under the button. TeMPo already pins the button. Conditions then scroll beneath Checks, with the button still in reach. The button copy keeps talking about screening and OneCalendar. It does not become a conditions action.

Permits and Documents, and Checks, keep the clipping they have today (`V37ClipPanel`): a tall block peeks, then Expand. Conditions does not use that clip. Every rule sentence is on the page. The row opens only to show the source. Twenty safety lines hidden behind a second Expand is how a “stop hot work” rule gets missed. ElevenLabs and Peerspace keep the rule visible and hide the extra text.

Headline formulas, unchanged:

- Permit project: pill **Permit Required**, headline **This Project Needs N Permits and N Checks** (or “a Permit” / “1 Permit” / “1 Check”, as now). Conditions are not in N.
- No permit, checks remain: pill **No Permit Required**, headline **Proceed Once the CAG Checks Are Complete**.
- No permit, no checks: pill **No Permit Required**, headline **You May Proceed with These Works.**

A no-permit project shows no Conditions section, including no “0 conditions” empty state.

## 3. Where the conditions list sits

The list sits in the Conditions section. The permit row stays the permit name, numbered, as it is now.

The 15 Dec proposal put “N conditions to follow” on the permit row and opened the full list there. That list is 19 hot-work rules today, 20 after the fire-station call is split. The row already lives inside Permits to Apply, which lives inside Permits and Documents. Opening the rules there puts ongoing site rules inside the apply-and-submit list.

The Mobbin evidence points the other way:

- Starling, Deputy and Vanta put a second job in a sibling group, not inside a row of the first job.
- Turo puts a long second list behind a count on that group, then opens it as its own list.
- Deel keeps the outcome count and the task list apart.
- Binance keeps an ongoing rule out of the checklist.

The count therefore lives on the Conditions heading (“Conditions · 20”), the way Vanta and Turo put the count on the group.

A project whose screener returns rules from more than one permit stacks those rules in this same section, in phase order. The permit name is not a heading and not a tab. Whether the screener ties a condition to a permit or to the project is still open. This layout reads one list either way. If the answer later is “per permit”, the permit name can join the expand panel beside the clause, in the same place as the report line. The mock does not add that line.

Renovation (Terminal) brings no conditions in the prototype, so its row is unchanged. A permit with no conditions does not show a zero.

## 4. What to build

The mock shows three frames, in the contractor voice (the person who can edit and who sees Start Screening). Tenant and officer copy stays on the leads `v37PermitLead` and `V37NonePack` already use. Rebuild those leads with the same strings; only the Conditions block is new, and it uses the same sentences for every role. Print and Share are how the sheet leaves the page. They are not an acknowledgement.

Rows start closed in the product. The mock leaves the flashback-arrestor row open so the panel is visible.

### Shared anatomy of Conditions

- Section title **Conditions**, then the count in the same grey weight as “Permits to Apply · 2”.
- Lead: **Rules to follow while the work runs. Screening does not cover them.**
- On the heading row, two text buttons, purple, not filled: **Print on-site sheet** and **Share with contractor**. Print prints the sentences with every panel closed. Share keeps the prototype’s meaning: anyone with the link can read the conditions. Neither writes a CAG record.
- Phase headings, in this order, omitted when empty: **Before you start**, **While working**, **When you finish**, **At all times**. Small, bold, grey, with a top rule. A count sits on the right of a subgroup, not as a pill.
- A row is the plain-English rule. No index number (those stay on Permits and on Checks, so the three lists stay easy to tell apart). No checkbox. No status pill. No clause on the closed row.
- A timing or a phone number sits on the right of the row, in grey, because it is how you carry out the rule. It is the Stripe one-line explanation, not a tag.
- The chevron opens a panel, in this order:
  1. Explainer, only when the prototype has one.
  2. Clause, then report line, as grey text. Example: “Clause 875 · Report line 112”. Two clauses: “Clauses 850 and 887 · Report lines 106 and 120”.
  3. Label **Screener wording**, then the original sentence.
  4. Text link **Flag this condition**.
- The closed row never says “Needs action first”, “Partly covered”, “Also when you finish”, or “Merged”.

### Permit case — hot work

Pill **Permit Required**. Headline **This Project Needs 2 Permits and 2 Checks**.

**Permits and Documents.** Lead: “Submit these in OneCalendar when you apply. Screening only checks the files.”

Permits to Apply · 2. Lead: “Screen your documents, then submit in OneCalendar.”

1. Renovation (Terminal)
2. Hotwork Permit

Documents to Prepare · 2. Lead: “Prepare these for the permits you’ll apply for.” Names from the blueprint backup’s Hotwork row. These are the files you submit. The fire patroller’s certificate is a condition (put it up on site), so it is not in this list. The CAG Fire Safety Manual is the “at all times” rule, so it is not in this list.

1. Hot Works Permit Form — Hotwork Permit
2. Hot Work Checklist — Hotwork Permit

**Checks** · lead “You still need to do these. Screening does not cover them.” Then View Full Guide.

1. Temporary Power Request
2. Gas Leak Test

These two names are the recap’s examples of checks, so the mock can show a Checks list beside the hot-work rules. A real project’s checks still come from the blueprint checklist rows. They are not produced by the hot-work conditions.

**Conditions · 20.** The prototype has 19 hot-work conditions. Splitting the fire-station call into a start row and a finish row makes 20. The safety-net pair stays one row.

Before you start. Three subgroups, from the recap’s sketch.

Get approval first · 1

- Get a work-at-height, lifting or confined-space permit if the job needs one. Right side: Apply in OneCalendar · 3 working days ahead. Panel: Clause 1172 · Report line 136. Screener wording: “Obtain a work-at-height, lifting, or confined-space permit before work. The hot-work half of this sentence is already step 6.” The row asks only for the other permit. The hot-work permit is already the permit in the list above.

Do on the day, before hot work starts · 4

- Call Fire Station 1 before hot work starts. Right side: 6541 2526. Panel: Clause 900 · Report line 130. Screener wording: “Tell Fire Station 1 before hot work starts and after it finishes.”
- Put up the fire patroller’s certificate next to your permit. Panel: Clause 903 · Report line 134. Screener wording: “Display the hot-work permit and the fire-patroller certificate. The renovation step already covers displaying the permit; it does not cover the certificate.” The row is only the certificate.
- Put up a hot-work warning sign. Panel: Clause 902 · Report line 132. Screener wording: “Display a hot-work warning sign.”
- Move anything that can burn away from below the work area. Panel: Clause 889 · Report line 122. Screener wording: “Remove combustibles beneath the hot work to a safe location.”

Prepare the work area · 4

- Cover glass, aluminium panels and tiles so sparks and grinding can’t damage them. Panel: Clause 121 · Report line 80. Screener wording: “Protect glass, aluminium panels, and tiles from welding sparks and abrasive damage.”
- Protect flammable liquids, and hang fire-resistant covers to catch sparks. Panel: Clause 884 · Report line 116. Screener wording: “Protect combustible and flammable liquids, and hang fire-resistant covers to catch sparks.”
- Seal the edges of those covers so sparks can’t get underneath. Panel: Clause 881 · Report line 114. Screener wording: “Seal the edges of covers so sparks cannot get underneath.”
- Fit flashback arrestors at both ends of gas welding hoses. Panel, explainer first: “A flashback arrestor stops a flame travelling back up the hose into the gas tank.” Then Clause 875 · Report line 112. Screener wording: “Gas welding hoses must have flashback arrestors at both ends.”

While working. Flat list. The stop rule is first because the sentence itself carries the weight. It has no red tag.

- Stop hot work if the building’s fire alarm or sprinklers are switched off. Clause 695 · Report line 86. “No hot work while the building’s fire protection or detection system is out of service.”
- No welding, cutting or grinding within 3 m of a safety net. Clauses 850 and 887 · Report lines 106 and 120. Panel holds both original sentences: “No welding, cutting, or grinding within 3 m of a safety net.” and “No welding, cutting, or grinding within 3 m of the safety net (same duty as line 106).” One row. No “Merged” label.
- If you can’t avoid working near a safety net, shield it with material that won’t burn. Clause 851 · Report line 108. “If that work is unavoidable, shield the safety net with non-combustible material.”
- No hot work within 3 m of an air-return duct, unless CAG agrees special arrangements. Clause 886 · Report line 118. “No hot work within 3 m of an air-return duct unless special arrangements are made.”
- Ventilate indoor hot work so fumes don’t spread to other areas. Clause 892 · Report line 124. “Ventilate indoor hot work so fumes do not spread into non-work spaces.”
- Extract or filter welding fumes so they don’t reach air-conditioned areas. Clause 578 · Report line 84. “Extract or filter welding fumes so the smell does not enter air-conditioned space.”
- Keep hot-work fumes out of nearby air-conditioning return air. Clause 869 · Report line 110. “Keep hot-work fumes out of nearby air-conditioning return air.”
- Use ionisers if hot work, painting or other smelly work could spread smells to nearby areas. Clause 564 · Report line 82. “Install ionisers where hot work, painting, or pungent work would smell into surrounding areas.”

When you finish · the second half of the fire-station call, its own row.

- Call Fire Station 1 to say hot work has finished. Right side: 6541 2526. Panel: Clause 900 · Report line 130. Same screener wording as the start call.

At all times

- You are fully responsible for fire safety throughout the hot work. Clause 114 · Report line 78. “The applicant is fully responsible for fire-safety precautions throughout hot works.”
- Follow the CAG Fire Safety Manual and SCDF fire-safety practice. Explainer: “SCDF is the Singapore Civil Defence Force, which sets national fire-safety rules.” Clause 791 · Report line 90. “Comply with the CAG Fire Safety Manual and SCDF fire-safety practice.”

Under the list, one grey line, from the prototype’s footer: “The original clause applies. If a condition looks wrong, flag it.”

Bar: “This doesn’t submit. **You apply in OneCalendar**” and **Start Screening**.

### No-permit case — checks remain

Pill **No Permit Required**. Headline **Proceed Once the CAG Checks Are Complete**.

**What to Do Next.** Lead: “Keep your Project Officer informed while works are in progress.”

1. Share your works dates — Tell your Project Officer when works start and finish
2. Complete the CAG checks below — These still apply on site, even without a permit
3. Flag changes early — Edit scope if the works change, so we can check whether a permit is now required

**Checks.** Lead: “You still need to do these at CAG, even without a permit.”

1. Ceiling Inspection Sign-Off
2. Waterproofing Checks & Water Ponding Test

View Full Guide under the list. Bar: “Complete the CAG checks for this project” and **View Full Guide**.

No Conditions heading, no empty state, no print or share.

### No-permit case — nothing else to do

Pill **No Permit Required**. Headline **You May Proceed with These Works.**

**What to Do Next.** Same lead. Two rows only:

1. Share your works dates — Tell your Project Officer when works start and finish
2. Flag changes early — Edit scope if the works change, so we can check whether a permit is now required

No Checks block, no Conditions block, no bar.

## 5. Unchanged, and still open

Unchanged:

- Permits and documents, Checks, and Conditions stay three different things. A check is done once. A condition keeps applying. Conditions never join the Checks list.
- The three headlines and the two pills, including the full stop on “You May Proceed with These Works.”
- A no-permit project shows no conditions.
- Permit rows and document rows keep their current anatomy. Document “Show Requirements” and Samples stay as they are. The mock uses two short document rows and does not redraw Samples.
- The screening bar’s copy, who sees Start Screening versus View Screening, and View Full Guide.
- Role leads for tenant and officer.
- The hot-work critique: no “Needs action first” on each row, no “Partly covered” bookkeeping, the fire-station finish call is its own row, and the clause and report line stay in the expand panel.
- Permits and Documents, and Checks, keep today’s clipped Expand when the block is taller than the viewport.

Still open. This pass does not design an answer:

- Are conditions tied to each permit, or to the whole project?
- Does the tenant formally acknowledge them, and does CAG keep a record?
- Will the screener output include phase and action tags, or do we add them? The page uses the prototype’s four phases, and the three Before-you-start groupings from the recap’s sketch, as headings. It does not add a tag editor or a new chip set.
- Does a CAG officer review the screener output before the tenant sees it?
- Do any conditions apply to every renovation, even with no permit? Until that answer exists, the no-permit page shows none.
- What TE/CP means. It is not in the hot-work list. The ceiling condition that uses it stays out of this mock.
