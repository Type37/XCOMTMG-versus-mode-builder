// What a unit is, what it costs and what its profile reads, from the book.
// Operatives: p205 to p206 costs, p21 base profile, p179 ranks, p195 and p196
// labs, p35 Heavy Slow, p230 to p231 armor. Defaults the book leaves open are
// in notes/RULINGS.md.
import {
  CLASS_BY_ID, RANK_BY_ID, SHIV_BY_ID, ALIEN_BY_ID, PROFILES, ITEM_BY_ID,
  itemByName, itemCost, isBuyable, operatives, equipment, points,
} from "../data/index.js";

export const uid = () => Math.random().toString(36).slice(2, 10);

const UPGRADE_COST = Object.fromEntries(operatives.upgradeCosts.rows.map((r) => [r.upgrade.replace("*", ""), r.points]));
export const upgradeCost = (id) => ({ geneModded: UPGRADE_COST["Gene Modded"], psi: UPGRADE_COST["Psi Operative"], mec: UPGRADE_COST["MEC Trooper"] }[id] || 0);

// The weapon slots a class has, each with the items versus can buy for it.
export function weaponSlots(classId) {
  const c = CLASS_BY_ID[classId];
  return (c.loadout.slots || [])
    .filter((s) => s.choices && s.slot !== "Support extra")
    .map((s) => ({ slot: s.slot, options: s.choices.map((ch) => itemByName(ch.name)).filter(isBuyable) }))
    .filter((s) => s.options.length);
}
// The one grenade or Gear item (p96): any priced grenade or Gear. MEC has none.
export function itemOptions(classId) {
  if (classId === "mec") return [];
  return [...equipment.weapons.filter((w) => w.isGrenade), ...equipment.gear].filter(isBuyable);
}
// Support's extra Smoke Grenade or Medikit (p32, p96).
export const extraOptions = (classId) => (classId === "support" ? ["smoke-grenade", "medikit"].map((id) => ITEM_BY_ID[id]) : []);
export const armorOptions = (classId) => (classId === "mec" ? [] : equipment.armor.filter(isBuyable));

export function newOperative(classId = "support") {
  const u = { key: uid(), kind: "op", classId, rankId: "squaddie", upgrade: null, weapons: {}, armorId: "body-armor", itemId: null, extraId: null };
  return withDefaults(u);
}
// Every weapon slot holds a weapon; an empty or stale slot takes the slot's
// first choice, which is the Standard-issue one (p96).
export function withDefaults(u) {
  if (u.kind !== "op") return u;
  const weapons = {};
  for (const s of weaponSlots(u.classId)) {
    const cur = u.weapons?.[s.slot];
    weapons[s.slot] = s.options.some((o) => o.id === cur) ? cur : s.options[0].id;
  }
  const mec = u.classId === "mec";
  return {
    ...u,
    weapons,
    upgrade: mec ? null : u.upgrade,
    armorId: mec ? null : u.armorId || "body-armor",
    itemId: mec || !itemOptions(u.classId).some((i) => i.id === u.itemId) ? null : u.itemId,
    extraId: u.classId === "support" ? u.extraId : null,
  };
}
export const newShiv = (shivId = "shiv") => ({ key: uid(), kind: "shiv", shivId, weaponId: "shiv-minigun" });
export const newAlien = (profileId) => ({ key: uid(), kind: "alien", profileId });

export const shivWeapons = (shivId) => SHIV_BY_ID[shivId].weapons.options.map((o) => ({ item: ITEM_BY_ID[o.weapon], cost: points(o.versusCost) }));

// Each priced part of a unit, for the cost line and the total.
export function costParts(u) {
  if (u.kind === "alien") {
    const e = ALIEN_BY_ID[u.profileId];
    return [{ label: PROFILES[u.profileId].name, n: e.points }];
  }
  if (u.kind === "shiv") {
    const s = SHIV_BY_ID[u.shivId];
    const w = shivWeapons(u.shivId).find((o) => o.item.id === u.weaponId);
    return [{ label: s.name, n: points(s.versusCost) }, { label: w.item.name, n: w.cost }];
  }
  const parts = [{ label: RANK_BY_ID[u.rankId].name, n: RANK_BY_ID[u.rankId].versusCost }];
  if (u.classId === "mec") parts.push({ label: "MEC Trooper", n: upgradeCost("mec") });
  if (u.upgrade) parts.push({ label: CLASS_BY_ID[u.upgrade].name, n: upgradeCost(u.upgrade) });
  for (const id of [...Object.values(u.weapons), u.armorId, u.itemId, u.extraId].filter(Boolean)) {
    parts.push({ label: ITEM_BY_ID[id].name, n: itemCost(ITEM_BY_ID[id]) });
  }
  return parts;
}
export const unitPoints = (u) => costParts(u).reduce((n, p) => n + (p.n || 0), 0);

function defaultTitle(u) {
  if (u.kind === "alien") return PROFILES[u.profileId].name;
  if (u.kind === "shiv") return SHIV_BY_ID[u.shivId].name;
  return className(u);
}
// A unit's name. Given its force, unnamed units that share a default name are
// numbered in roster order (Heavy 1, Heavy 2), so each one reads apart.
export function unitTitle(u, units) {
  if (u.name) return u.name;
  const t = defaultTitle(u);
  if (!units) return t;
  const same = units.filter((o) => !o.name && defaultTitle(o) === t);
  return same.length > 1 ? `${t} ${same.findIndex((o) => o.key === u.key) + 1}` : t;
}
const cap = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\bMec\b/, "MEC");
export function className(u) {
  const c = cap(CLASS_BY_ID[u.classId].name);
  if (u.upgrade === "psi") return `Psi ${c}`;
  if (u.upgrade === "geneModded") return `Gene Modded ${c}`;
  return c;
}
export function unitSubtitle(u) {
  if (u.kind === "alien") return ALIEN_BY_ID[u.profileId].group === "soldier" ? "Soldier" : ALIEN_BY_ID[u.profileId].group === "special" ? "Special Figure" : "Assault Figure";
  if (u.kind === "shiv") return u.name ? `${SHIV_BY_ID[u.shivId].name}, ${ITEM_BY_ID[u.weaponId].name}` : ITEM_BY_ID[u.weaponId].name;
  return u.name ? `${RANK_BY_ID[u.rankId].name} ${className(u)}` : RANK_BY_ID[u.rankId].name;
}

// The profile a unit plays with. Values are numbers, Speed in inches.
export const STAT_KEYS = [
  ["initiative", "Initiative"], ["speed", "Speed"], ["combat", "Combat"], ["toughness", "Toughness"],
  ["morale", "Morale"], ["will", "Will"], ["armor", "Armor"],
];
const inches = (s) => Number(String(s).replace(/[^\d]/g, ""));
export function unitStats(u) {
  if (u.kind === "alien") {
    const s = PROFILES[u.profileId].stats;
    return { speed: inches(s.speed), combat: s.combat, toughness: s.toughness, morale: s.morale, will: s.will, armor: s.armor, damage: PROFILES[u.profileId].damagePoints ?? null };
  }
  if (u.kind === "shiv") {
    const s = SHIV_BY_ID[u.shivId];
    const p = s.profile;
    return { initiative: p.Initiative, speed: inches(p.Speed), combat: p.Combat, toughness: p["Toughn."], morale: p.Morale, will: p.Will, armor: p.Armor, damage: s.damageCapacity };
  }
  const rank = RANK_BY_ID[u.rankId].stats;
  const st = { ...rank };
  st.speed = rank.speedInches; delete st.speedInches;
  st.combat = rank.combatSkill; delete st.combatSkill;
  if (u.classId === "heavy") st.speed -= 1; // Slow, p35
  if (u.upgrade === "geneModded") { st.initiative += 1; st.speed += 1; st.toughness += 1; st.morale += 1; } // p195
  if (u.upgrade === "psi") st.will = 5; // p206
  if (u.classId === "mec") { st.toughness += 2; st.armor = 4; st.will += 1; st.morale += 1; } // p196
  else if (u.armorId) {
    const a = ITEM_BY_ID[u.armorId];
    st.armor = a.armorRating;
    const text = a.rules.bullets.join(" ");
    if (/\+1 to Will/.test(text)) st.will += 1; // Psi Armor, p230
    if (/Speed \+1/.test(text)) st.speed += 1; // Skeleton Suit, Ghost Armor, p231
  }
  st.damage = null;
  return st;
}
