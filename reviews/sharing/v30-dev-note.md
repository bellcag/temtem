# Home v30 — engineering note

Local route: `/home-v30`. Same tenancy-guide cards are on `/home-v29`.

Live `/home` stays the current dashboard. Do not publish this cut over `/` or `/home`.

## Process phase cards

The four cards under **Process** follow `reviews/sharing/v30-phase-card-copywriting-spec.md`. The section title matches the Process module and the side nav. The action is **See all**, same as Current work and What changed, and it opens Process.

That spec is the copywriting instruction for this section. Use it when adding or rewriting a phase card. Each card is exactly two sentences: a scope sentence, then one guidance sentence (a gate, a recurring obligation with its cadence, or an approval).

Approved bodies are at the bottom of the spec. They are already in `PHASE_GLANCE` in `src/pages/DashboardV30.tsx` and `src/pages/DashboardV29.tsx`. Do not paraphrase them.

The on-screen label is the purple number plus the Process filter name (`V28_PHASE_NAME`): Before opening, Starting the fit-out, While open, When leaving. Do not show Setup, Build, Operate, or Exit on these cards.
