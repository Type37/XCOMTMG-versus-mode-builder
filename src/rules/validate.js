// Force legality in versus mode. Book rules: p204 points limit, p205 "*Maximum
// of one allowed.", p206 one of each Standard Class before a second, p207 Alien
// figure limits. Defaults where the book is open are in notes/RULINGS.md.
import { STANDARD_IDS, ALIEN_BY_ID, CLASS_BY_ID } from "../data/index.js";
import { unitPoints } from "./units.js";

const cap = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
const joinAnd = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

export function validate(list) {
  const units = list.units;
  const used = units.reduce((n, u) => n + unitPoints(u), 0);
  const issues = [];
  const notes = [];
  if (used > list.budget) issues.push(`${used - list.budget} points over the ${list.budget} point limit.`);

  if (list.side === "xcom") {
    const ops = units.filter((u) => u.kind === "op");
    const count = (f) => ops.filter(f).length;
    for (const [rank, label] of [["lieutenant", "Lieutenant"], ["captain", "Captain"]]) {
      if (count((u) => u.rankId === rank) > 1) issues.push(`Only one ${label} is allowed.`);
    }
    if (count((u) => u.upgrade === "psi") > 1) issues.push("Only one Psi Operative is allowed.");
    // Campaign limits (p196, p234), not versus rules: a note, not an issue.
    if (count((u) => u.classId === "mec") > 1) notes.push("The campaign deploys one MEC Trooper per mission.");
    if (units.filter((u) => u.kind === "shiv").length > 1) notes.push("The campaign brings one SHIV into battle.");
    const by = Object.fromEntries(STANDARD_IDS.map((c) => [c, count((u) => u.classId === c)]));
    const missing = STANDARD_IDS.filter((c) => by[c] === 0).map((c) => cap(CLASS_BY_ID[c].name));
    for (const c of STANDARD_IDS) {
      if (by[c] > 1 && missing.length) issues.push(`A second ${cap(CLASS_BY_ID[c].name)} needs one each of ${joinAnd(missing)} first.`);
    }
  } else {
    const group = (g) => units.filter((u) => ALIEN_BY_ID[u.profileId]?.group === g).length;
    const special = group("special");
    const assault = group("assault");
    if (assault > 1) issues.push("Only one assault figure is allowed.");
    if (assault > 0 && special > 1) issues.push("Only one special figure is allowed with an assault figure.");
    if (assault === 0 && special > 2) issues.push("Only two special figures are allowed.");
  }
  return { used, issues, notes };
}
