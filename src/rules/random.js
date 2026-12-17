// A random legal force for a side and points limit: figures are drawn at random
// and each is kept only if the force stays legal (validate, with no notes) and
// inside the limit. `rand` is injectable so tests can repeat a draw.
import { BASE_CLASS_IDS, UPGRADE_IDS, RANKS, SHIVS, ALIEN_ENTRIES } from "../data/index.js";
import { newOperative, newShiv, newAlien, withDefaults, weaponSlots, itemOptions, extraOptions, armorOptions, shivWeapons } from "./units.js";
import { validate } from "./validate.js";

const pick = (xs, rand) => xs[Math.floor(rand() * xs.length)];

function randomOperative(rand) {
  const u = newOperative(pick(BASE_CLASS_IDS, rand));
  const weapons = Object.fromEntries(weaponSlots(u.classId).map((s) => [s.slot, pick(s.options, rand).id]));
  const armor = armorOptions(u.classId);
  const items = itemOptions(u.classId);
  const extras = extraOptions(u.classId);
  return withDefaults({
    ...u,
    // Squaddies most often, as a squad mostly is.
    rankId: rand() < 0.5 ? "squaddie" : pick(RANKS, rand).id,
    upgrade: rand() < 0.25 ? pick(UPGRADE_IDS, rand) : null,
    weapons,
    armorId: armor.length ? pick(armor, rand).id : null,
    itemId: items.length && rand() < 0.5 ? pick(items, rand).id : null,
    extraId: extras.length && rand() < 0.5 ? pick(extras, rand).id : null,
  });
}
function randomShiv(rand) {
  const s = newShiv(pick(SHIVS, rand).id);
  return { ...s, weaponId: pick(shivWeapons(s.shivId), rand).item.id };
}
const randomUnit = (side, rand) =>
  side === "alien" ? newAlien(pick(ALIEN_ENTRIES, rand).profileId) : rand() < 0.12 ? randomShiv(rand) : randomOperative(rand);

// One draw stops when no figure it picks still fits, which can leave points
// unspent; the force kept is the fullest of several draws.
export function randomUnits(side, budget, rand = Math.random) {
  let best = [];
  let bestUsed = -1;
  for (let draw = 0; draw < 25; draw += 1) {
    const units = drawOnce(side, budget, rand);
    const { used } = validate({ side, budget, units });
    if (used > bestUsed) { best = units; bestUsed = used; }
    if (budget - used < 10) break;
  }
  return best;
}
function drawOnce(side, budget, rand) {
  let units = [];
  for (let tries = 0; tries < 400; tries += 1) {
    const next = [...units, randomUnit(side, rand)];
    const { used, issues, notes } = validate({ side, budget, units: next });
    if (!issues.length && !notes.length) units = next;
    if (budget - used < 10) break;
  }
  return units;
}
