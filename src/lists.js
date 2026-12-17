// Forces: what they are called, how they change, and their plain-text copy.
import { uid, withDefaults, unitPoints, unitTitle, unitSubtitle, costParts } from "./rules/units.js";
import { validate } from "./rules/validate.js";

export const SIDES = { xcom: "XCOM", alien: "Aliens" };
// Jet's default (2026-12-17).
export const DEFAULT_BUDGET = 150;
export const DEFAULT_NAMES = { xcom: "XCOM Squad", alien: "Alien Force" };

export const listTitle = (l) => l.name || DEFAULT_NAMES[l.side] || "";

export function rosterReducer(units, a) {
  switch (a.type) {
    case "add": return [...units, a.unit];
    case "set": return units.map((u) => (u.key === a.key ? withDefaults({ ...u, ...a.patch }) : u));
    case "del": return units.filter((u) => u.key !== a.key);
    case "insertAt": { const n = [...units]; n.splice(a.index, 0, a.unit); return n; }
    case "dup": {
      const i = units.findIndex((u) => u.key === a.key);
      const n = [...units];
      n.splice(i + 1, 0, { ...units[i], key: a.newKey || uid() });
      return n;
    }
    case "move": {
      const i = units.findIndex((u) => u.key === a.key);
      const j = i + a.delta;
      if (j < 0 || j >= units.length) return units;
      const n = [...units];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    }
    default: return units;
  }
}

export function rosterText(list) {
  const { used } = validate(list);
  const lines = [`${listTitle(list)} (${SIDES[list.side]}), ${used}/${list.budget} points`, ""];
  for (const u of list.units) {
    lines.push(`${unitTitle(u, list.units)}, ${unitPoints(u)} points`);
    lines.push(`  ${unitSubtitle(u)}`);
    const kit = costParts(u).slice(u.kind === "op" ? 1 : 0).map((p) => p.label);
    if (kit.length) lines.push(`  ${kit.join(", ")}`);
  }
  return lines.join("\n");
}
