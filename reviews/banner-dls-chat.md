# Banner chat — continue on the other laptop

This is the 15 Dec 2026 chat about the fail banner and the DLS Banners component. Cursor does not sync the live chat to another machine. This note is the copy.

## What Mirabelle is doing

The fail message has to sit in the DLS Banners structure. The body must be able to be one paragraph or a list of bullets. The developer asked for that.

The icon, the title, and the “What to do” line stay. Only the middle content changes, and the banner grows with the list.

## DLS banner

Yes. It is in the shared CAG library **➗ Components**, on the page **Feedbacks (Toast, Banner, Alerts)**.

- Banners set: https://www.figma.com/design/3su4ZawztoMfpioxXkgZP8/?node-id=199-28578
- Page: https://www.figma.com/design/3su4ZawztoMfpioxXkgZP8/?node-id=199-27182
- File key `3su4ZawztoMfpioxXkgZP8`. Component set `199:28578`.

Desktop, Floating, White, Expand (`199:28657`) is the variant in use. Layers:

- Outer: vertical, padding 16 top and bottom, 80 left and right, gap 12
- `Banner Content` (horizontal, gap 24)
  - `Content` (horizontal, gap 16)
    - `Icon`: `Icons/Black/Exclamation-Alert` 24px, gap 4, plus “1 of 3”
    - `Container` (vertical, gap 16)
      - `Notification content`
        - `Text + Supporting Text` (gap 4): `Main Text`, `Supporting Text`
        - `Button`: Dismiss, All Notification
  - `Buttons`: Expand, Close

Properties on the DLS component:

- Device: Desktop, Mobile, Mobile (Multiple)
- Position: Floating, Top, Bottom
- Colour: White, Brand, Black
- State: Expand, Condensed, (Stack) Condensed
- Close, Expand, Notification Count
- Show Icon Button, Show Buttons, Primary Button, Secondary Button

## CheckFail, the content

https://www.figma.com/design/4BLwttsXSn0qbNt1i0L9AL/TeMPo-Designs?node-id=4083-18804

`_Components/Projects/CheckFail` (`4083:18804`), Components page `5:4`, section `118:4278`.

- Fill `Colors/Grey/50`, stroke `Colors/Grey/200`, padding 16, radius `Radius/radius-md` (12), gap 8
- `Icons/Black/Cross` 20px, glyph `Colors/Red Error/600`
- Title, Body L Bold: “Method of Statement is flagged”
- Body, Body L Regular, Grey/700: “No qualified fire patroller named for hot works on site.”
- Fix: **What to do:** in L Body Text 16/Bold, then “ Replace this file, then screen the pack again.” in Regular
- One sentence in the body. No bullet list. Height 112.

CheckFail and DLS Banners share only the text stack (title, 4px, supporting line). CheckFail does not have the count, expand, close, buttons, 24px alert icon, 16px icon gap, or 80px side padding.

## CheckBanner, what was built

https://www.figma.com/design/4BLwttsXSn0qbNt1i0L9AL/TeMPo-Designs?node-id=6806-25245

`_Components/Projects/CheckBanner` (`6806:25245`), placed under CheckFail at x 58, y 33903.

A first version only renamed CheckFail’s layers. That does not follow the DLS. It was replaced.

It is now a wrapper whose only child is an instance of DLS Banners (`6807:25859`), variant **Device=Desktop, Position=Floating, Colour=White, State=Expand**. Size 1408×148. The wrapper has no properties of its own.

The controls are on the inner **Banners** instance, not on CheckBanner. Select `Banners` to see Device, Position, Colour, State, and the show/hide booleans. The title and supporting sentence are text overrides on that instance.

Overrides:

- Main Text: “Method of Statement is flagged”
- Supporting Text: the reason, then a line break, then “What to do: Replace this file, then screen the pack again.”
- Buttons still say Dismiss and All Notification. Those labels are the DLS ones.

The “What to do” sentence is in the supporting-text slot because the DLS banner has one body field.

## Developer feedback

One banner. The body is either:

- one paragraph, or
- bullet points, when several things are wrong.

The middle slot is `Supporting Text`. Paragraph vs bullets is not built yet.

## Stacking scenario

Mirabelle shared a screen, **Issues to resolve (5)**. The same banner is used several times, stacked with space between them. Four are visible. Each card has:

- a red cross
- a bold title (the requirement)
- one paragraph starting “Requirement not met:”
- **What to do:** and the instruction

Examples of the titles:

- The method statement must detail the work processes, including tools/equipment used and step-by-step process such as installation works
- The method statement must include floor / wall protection and anti-dust measures
- The permit/submission end date in the application must align with the end date stated in the Method Statement (MOS)
- The method statement must state pre-test and post-test procedures where the works affect the fire alarm or ceiling

This stack looks like CheckFail repeated (red cross, grey card, no “1 of 3”, no expand/close, no Dismiss). It is the open question against the full DLS page banner now inside CheckBanner.

## Not done

- A supporting-text treatment for one paragraph and for bullets
- Applying that to the stacked “Issues to resolve” list
- Changing the DLS button labels away from Dismiss and All Notification
