# Check with DLS

Bring this list when Tenancy Journey is finished. These are questions for the design system. Do not invent a local component to close them.

## Open

### A Focus state on Filter Chip

- Date: 10 Dec 2026
- Where it shows: Ask TeMPo AI. The source chip, and the reason chips on a useful or not-useful note.
- Ask: Filter Chip has Default, Default: Hover, Applied, Applied: Hover, and Disabled. It has no Focus state. Focus is the ring for someone moving with the keyboard. It is separate from Hover, which is the pointer, and from Applied, which is a chosen chip. Can DLS add Focus to that set? Until it exists, the prototype does not draw a focus ring on these chips.
- Status: Open

### A flag icon

- Date: 25 Nov 2026
- Where it shows: Ask TeMPo AI, Search Accuracy. Each cited source has a Flag button that opens Download a debug log. The prototype uses the lucide Flag glyph.
- Ask: 👻 Iconography has `Icons/Flags` (country flags) but no report-flag glyph. Can DLS add `Icons/Black/Flag`? Until then the key screens use a stand-in, `_Atoms/Chat/FlagIcon` `5197:127820`, with its stroke bound to Grey/700. Swap it out when the library icon exists.
- Status: Open

### A button the same size as a chip

- Date: 17 Oct 2026
- Where it shows: Tenancy Journey step cards. People and systems are chips at chip height. Actions beside them (What’s Ahead, Open Project) are buttons, and the button is taller than the chip.
- Ask: Can DLS add a small button that is the same height as a chip? Or should the chip and the button be one component, so a label that opens something and a label that only names something share one size?
- Status: Open
