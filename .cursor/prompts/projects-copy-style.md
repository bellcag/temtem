# Rewrite Projects copy in the Pre-submission Screening voice

Rewrite the user-facing copy in the v37 Projects module (`/works-v37`) so it reads like these two TeMPo Designs screens:

- Pre-submission Screening card, Figma `1272:83215`
- How does this work? dialog, Figma `1508:111195` (already in code as `PackHowItWorks`)

Change v37 only. Gate every shared string on `isV37Path` / `v37`, so v36 and older cuts render exactly as before. Change copy only, not layout, styles, routes, or behaviour.

## The voice, from those screens

Reference lines:

- Title: “Pre-submission Screening”
- Lead: “Check that you have the right documents and pass basic hygiene checks before your actual submission in OneCalendar”
- Notice: “This is a preliminary screening only and **not submission**. Your application is still subject to approval in OneCalendar.”
- Buttons: “Start Now →”, “Learn More”
- Steps: “Answer questionnaire”, “View document checklist”, “Upload documents & Screen”, “Fix errors & Re-screen”, “Download & Submit”
- Step body: “Tell us about your permit and planned works so we can tailor the screening to your application.”

Rules:

1. **Speak to the reader.** Use “you” and “your”. The system is “we” or “the system”: “so we can…”, “let the system check them…”.
2. **Say what they get and why.** One or two plain sentences. Put the reason after “so”. Add a helpful detail when it saves a question (“along with helpful samples to guide you”).
3. **Titles are short and lead with a verb** for actions (“View document checklist”). Use sentence case. A word after “&” takes a capital (“Upload documents & Screen”). Feature names are Title Case (“Pre-submission Screening”).
4. **Buttons are Title Case, one to three words.** A primary button that moves forward gets the arrow: “Start Now →”. A secondary text button: “Learn More”, “Edit Answers”, “View Guide”.
5. **A single-sentence lead under a card title has no full stop.** Multi-sentence copy keeps its full stops.
6. **Notices bold the one phrase that matters** (“**not submission**”) and end by saying where approval happens.
7. **Use these words:** screening / screen / re-screen, documents (not files), questionnaire, requirements, issues, results summary, application, permit, OneCalendar, submit through OneCalendar.
   **Avoid:** pack, check (as the feature name), files, Permit documents (as a place), anything internal (OneDrive, Newforma, SharePoint, Hard Disk, Customer Discovery Insights, Key Management System, Procurement).
8. **Keep counts and proper nouns exact.** Permit names, document names, unit numbers, and tenant names are data. Do not rewrite them.
9. **Read-only roles get read-only verbs.** If the reader cannot write (tenant, officer), use “View …” rather than “Start …”.

## Where to look

- `src/components/v35/ProjectsList.tsx`: create card, intro card, buttons (v37 branches)
- `src/pages/WorksV28.tsx`: v37 list lead (`v31Lead`), confirm overlay, questionnaire lead and return notes, `V37ScopeReady`, guide back link
- `src/components/v35/CheckDocuments.tsx`: v37 edit-answers strip and back link

Leave alone: the Check permit documents header and stepper (shared with v36), and `PackHowItWorks` (already matches).

## Done means

- Every v37 project screen reads in this voice: list, create card, questionnaire, overlay, overview, guide link, document steps strip.
- v36 renders the same strings as before.
- Checked in the browser on `/works-v37` and `/works-v36`.
