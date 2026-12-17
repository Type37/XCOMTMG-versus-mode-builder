# The Rulebook's Colour and Type Tokens

Measured 2026-12-17 from every page of `XCOM The Miniatures Game Core Rules Digital_v021m.pdf` with PyMuPDF: vector fills by area, line colours by count, text colours by character count, and fonts by character count.

## Colours

| Token | Hex | Where the book uses it |
| --- | --- | --- |
| XCOM Teal | `#67B7C0` | The main accent. Largest fill in the book, nearly all rules and frames (6,584 strokes), section headings, table heads, contents entries |
| Teal Dark | `#5FA9B1` | EXAMPLE, NOTE and PAY ATTENTION TO boxes (italic text) |
| Teal Pale | `#C1E3EC` | Section title text and contents leaders on dark pages, pale panels |
| Ink | `#1D1D1B` | Body text (400,426 characters) |
| Grey | `#646363` | Index and secondary text |
| Alert Red | `#E5252A` | Status tokens: Blip, Suppression, Ammo, Wounded, Panicked, Armor Breach, Blown Cover; IMPORTANT boxes |
| Advice Green | `#45AD53` | ADVICE boxes, Zombie, Discovery, Alien, Resource, Objective tokens, Standard Operative |
| Psi Purple | `#A09CCD` | OPTIONAL RULE boxes, Psi Operative, Special Missions |
| Essential Yellow | `#F9B125` | ESSENTIAL DATA boxes, EXALT Missions |
| Navy | `#304167` | Small fills |

## Type

| Face | Use in the book |
| --- | --- |
| PT Sans (Regular, Italic, Bold, Bold Italic) | All body text |
| AF Carplates Medium | Headings, box titles, token labels, table heads (profile heads mixed case on p21, weapon heads stacked caps on p55: WEAPON, RANGE, FIREP., ARMOR TEST, HIT MOD., TOUGHN. MOD., CRIT.) |

## How the App Uses Them

- `src/theme/palette.config.json` seeds an Astryx palette with Teal, Red, Green, Purple, Yellow and Navy; `xcom.palette.ts` is generated from it.
- `src/theme/theme.js` maps the accent to the teal family and the named colours to the book's families. Text and buttons use darker stops of the same family, because the book’s own teal is 2.3:1 on white, too light for text. The button fill (`#006B75`) is 6.25:1 under white text and the accent text (`#005E66`) is 7.52:1 on white (Checked: WCAG formula run on the hex values).
- PT Sans ships with the app through `@fontsource/pt-sans`. Body text prints at 9.5pt (the book: 9pt).
- AF Carplates Medium is Jet's purchased copy (2026-12-17), converted to `src/fonts/af-carplates-medium.woff2` and `.woff` with fontTools, loaded by `src/fonts/carplates.css`. Its fsType is 0 (no embedding restriction). The theme uses it for headings and table heads.
- Print-sheet table cells use PT Sans Narrow (`@fontsource/pt-sans-narrow`, OFL) through `src/theme/sheet.js`, so two cards fit an A4 row.
