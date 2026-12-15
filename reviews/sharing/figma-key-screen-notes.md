# Notes for sending screens to Figma

This page is a running list. Each note is something to look at again before we next ask the assistant to send a TeMPo screen into Figma.

It is written for anyone on the team. You do not need to know the tools.

**Not on Confluence yet.** We keep it here until we are ready to publish it.

---

## How to add a note

Copy the block below and fill it in. Put the newest note at the top of the list.

```
### Short title
- Date:
- Screen:
- What we expected:
- What came out:
- Why it happened:
- What to check next time, before the screen is built:
- Status: Open
```

When a note has been folded into the way we brief the next screen, change Status to **In the brief**.

---

## Open

### A step card gets a shadow only when the page still shows one

- Date: 15 Oct 2026
- Screen: Tenancy Journey, v36 (`/process-v36`), the OneCalendar step card
- What we expected: A flat card. White fill, grey border, no drop shadow.
- What came out: The Figma card had a drop shadow.
- Why it happened: A shared style still names the shadow. This page turns that shadow off. The brief said to apply the shadow whenever that name appeared, so the off switch was missed.
- What to check next time, before the screen is built:
  1. Look at the card on the live page. If you cannot see a shadow, do not add one.
  2. If the classes include both a shadow and `shadow-none`, `shadow-none` is the one that counts.
- Status: In the brief

### A person tag uses the chip the code names

- Date: 15 Oct 2026
- Screen: Tenancy Journey, v36 (`/process-v36`), “Project Officer” on a step card
- What we expected: The tag named in the code, Attribute Chip. It is a small grey label with slightly square corners.
- What came out: A Status Chip. That is a round pill used for a status, with the dot hidden.
- Why it happened: The brief said a grey label can be the existing chip with its icon turned off, and the chip it named was Status Chip. The code already named Attribute Chip, and that piece was not opened.
- What to check next time, before the screen is built:
  1. Read the name in the code before picking a lookalike.
  2. Person tags are Attribute Chip. Status Chip is only for a status.
- Status: In the brief

### Each line on a card is checked before a new component is drawn

- Date: 15 Oct 2026
- Screen: Tenancy Journey, v36 (`/process-v36`), the phase cards
- What we expected: “PHASE 1” and “Set Up” on one line would be its own small piece, because no library control can make that line. The card would use that piece.
- What came out: The whole phase card was drawn as one new component. “PHASE 1” and “Set Up” were typed inside it. The library selector card was not opened first.
- Why it happened: The brief said not to invent a piece when an existing control can make it. It did not say to open the card and test each line. Once the card existed, the words inside it were treated as its text.
- What to check next time, before the screen is built:
  1. List every line on the card: the title line, the short description, the icon, each chip.
  2. For each line, try the closest library piece: change its variant, turn a switch on or off, swap the icon, change the words, change the colour.
  3. If one of those works, use that library piece. If none of them can make the line, that line is the new piece, and the card uses it. Do not type the line into the card.
- Status: In the brief

### Step cards: people and systems sit beside the steps

- Date: 15 Oct 2026
- Screen: Tenancy Journey, v36 (`/process-v36`), desktop and mobile
- What we expected: On a wide screen, the steps stay on the left. People and systems sit in a column on the right. On a phone, that column moves under the steps. Card corners are softly rounded, and the four phase cards are the same height.
- What came out: The first cards were one long column: the story, then the steps, then people, then systems. Corners were rounder than the prototype. The phase cards were shorter than the ones on screen, so the row looked uneven.
- Why it happened: The brief said “build the step cards” but did not say how the pieces sit next to each other. The assistant stacked them. It also used a larger corner size than the one the prototype actually shows.
- What to check next time, before the screen is built:
  1. Look at the live page on a wide screen and on a phone. Write down what sits beside what, not only what is on the card.
  2. For a step card, say this in the brief: on desktop, steps on the left, people and systems in a column on the right. On mobile, that column goes underneath.
  3. Match the corner roundness and the phase-card height to the live page before calling the screen done.
- Status: Open. Revisit this when we next write the brief for sending a screen to Figma. Do not treat the Tenancy Journey screens as the pattern until this is in the brief.
