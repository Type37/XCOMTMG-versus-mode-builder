// The app's theme: Astryx neutral, recoloured with the rulebook's own colours
// (notes/BOOK-TOKENS.md). Every colour comes from the generated palette, whose
// seeds are the book's fills, so text and controls keep Astryx's contrast.
// Overrides go through defineTheme, as Astryx asks, not CSS.
import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";
import { neutralIconRegistry } from "./icons.js";
import { palette } from "./xcom.palette.ts";

const { teal, red, green, purple, yellow, navy } = palette;

// Sizes on a 16px base for a finger, as in the Xenos builder: 44px controls
// (Apple's minimum) and 16px text, which also stops iOS zooming into a field.
const ROOMY_TYPE = {
  "--font-size-xs": "0.6875rem",
  "--font-size-sm": "0.8125rem",
  "--font-size-base": "1rem",
  "--font-size-lg": "1.1875rem",
  "--font-size-xl": "1.4375rem",
  "--font-size-2xl": "1.75rem",
  "--font-size-3xl": "2.0625rem",
};

export const xcomTheme = defineTheme({
  name: "xcom",
  extends: neutralTheme,
  icons: neutralIconRegistry,
  // PT Sans is the book's body face (Checked: font names in the PDF).
  typography: {
    body: { family: "PT Sans", fallbacks: "ui-sans-serif, system-ui, sans-serif" },
    // AF Carplates Medium is the book's heading and table-head face.
    heading: { family: "AF Carplates", fallbacks: "PT Sans, ui-sans-serif, system-ui, sans-serif" },
  },
  tokens: {
    // The book's teal (#67B7C0) is its accent: rules, headings, table heads.
    // Its pale stop is too light for text on white, so text and fills take
    // darker stops of the same family.
    "--color-accent": [teal.light[40], teal.dark[70]],
    "--color-accent-muted": [teal.light[95], teal.dark[25]],
    "--color-text-accent": [teal.light[35], teal.dark[75]],
    "--color-icon-accent": [teal.light[35], teal.dark[75]],
    // Named colours, each from the book's own use of it.
    "--color-text-teal": [teal.light[30], teal.dark[80]],
    "--color-text-red": [red.light[35], red.dark[80]],
    "--color-text-green": [green.light[30], green.dark[80]],
    "--color-text-purple": [purple.light[35], purple.dark[80]],
    "--color-text-yellow": [yellow.light[30], yellow.dark[80]],
    "--color-text-blue": [navy.light[35], navy.dark[80]],
    "--color-icon-teal": [teal.light[40], teal.dark[75]],
    "--color-icon-red": [red.light[45], red.dark[75]],
    "--color-icon-green": [green.light[40], green.dark[75]],
    "--color-icon-purple": [purple.light[45], purple.dark[75]],
    "--color-icon-yellow": [yellow.light[40], yellow.dark[75]],
    "--color-text-error": [red.light[40], red.dark[80]],
    "--color-text-success": [green.light[35], green.dark[80]],
  },
  adaptations: {
    rules: [
      {
        when: { pointer: "coarse" },
        value: { tokens: { ...ROOMY_TYPE, "--size-element-sm": "36px", "--size-element-md": "44px", "--size-element-lg": "48px" } },
      },
    ],
  },
  components: {
    // A Token in a row shrank with it and cut its label (Xenos builder gotcha).
    token: { base: { flexShrink: 0 } },
    // Table heads in the book's heading face, as in its profile and weapon tables.
    "table-header-cell": { base: { fontFamily: "\"AF Carplates\", \"PT Sans\", ui-sans-serif, sans-serif" } },
    text: {
      "color:teal": { color: "var(--color-text-teal)" },
      "color:red": { color: "var(--color-text-red)" },
      "color:green": { color: "var(--color-text-green)" },
      "color:purple": { color: "var(--color-text-purple)" },
      "color:yellow": { color: "var(--color-text-yellow)" },
    },
  },
});
