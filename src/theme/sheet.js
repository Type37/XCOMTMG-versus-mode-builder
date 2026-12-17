// The print sheet's tables: cells in PT Sans Narrow, the narrow cut of the
// book's body face, heads in AF Carplates (from the app theme). It lets two
// cards share an A4 row.
import { defineTheme } from "@astryxdesign/core/theme";
import { xcomTheme } from "./theme.js";

const narrow = { family: "PT Sans Narrow", fallbacks: "PT Sans, ui-sans-serif, system-ui, sans-serif" };
export const sheetTheme = defineTheme({
  name: "xcom-sheet",
  extends: xcomTheme,
  typography: { body: narrow },
});
