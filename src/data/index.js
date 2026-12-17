// The transcribed rulebook data, indexed for the builder. Nothing here invents
// a rule: every number comes from the JSON files, which cite their pages.
import operatives from "./operatives.json" with { type: "json" };
import equipment from "./equipment.json" with { type: "json" };
import aliens from "./aliens.json" with { type: "json" };

export { operatives, equipment, aliens };

// "+5 points", "25 points", "Free", "Included" to a number.
export function points(cost) {
  if (!cost) return null;
  const s = typeof cost === "string" ? cost : cost.cost;
  if (!s) return null;
  if (/free|included/i.test(s)) return 0;
  const m = s.match(/(\d+)/);
  return m ? Number(m[1]) : null;
}

export const ITEMS = [...equipment.weapons, ...equipment.armor, ...equipment.gear];
export const ITEM_BY_ID = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
const ITEM_BY_NAME = Object.fromEntries(ITEMS.map((i) => [i.name.toLowerCase(), i]));
export const itemByName = (n) => ITEM_BY_NAME[n.toLowerCase()];
// An item can be bought in versus only if the cost table prices it (RULINGS.md).
export const itemCost = (item) => points(item?.versusCost);
export const isBuyable = (item) => item && itemCost(item) != null;

export const CLASSES = operatives.classes;
export const CLASS_BY_ID = Object.fromEntries(CLASSES.map((c) => [c.id, c]));
// The four Standard Classes versus allows (p206), then MEC Trooper.
export const STANDARD_IDS = ["support", "heavy", "sniper", "assault"];
export const BASE_CLASS_IDS = [...STANDARD_IDS, "mec"];
export const UPGRADE_IDS = ["geneModded", "psi"];

export const RANKS = operatives.ranks;
export const RANK_BY_ID = Object.fromEntries(RANKS.map((r) => [r.id, r]));

export const SHIVS = equipment.shivs;
export const SHIV_BY_ID = Object.fromEntries(SHIVS.map((s) => [s.id, s]));

export const PROFILES = Object.fromEntries(aliens.profiles.map((p) => [p.id, p]));
const ct = aliens.versus.costTable;
// Each entry of ALIEN FORCES COSTS (p206), with its group.
export const ALIEN_ENTRIES = [
  ...ct.soldiers.map((e) => ({ ...e, group: "soldier" })),
  ...ct.specialFigures.map((e) => ({ ...e, group: "special" })),
  ...ct.assaultFigures.map((e) => ({ ...e, group: "assault" })),
];
export const ALIEN_BY_ID = Object.fromEntries(ALIEN_ENTRIES.map((e) => [e.profileId, e]));
export const ALIEN_GROUPS = [
  ["soldier", "Soldiers"],
  ["special", "Special Figures"],
  ["assault", "Assault Figures"],
];
