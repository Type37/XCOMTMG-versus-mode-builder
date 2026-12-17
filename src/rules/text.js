// Everything a unit's card has to say, gathered from the book data: its weapons
// with their full profiles, then every rule it plays with, in the book's words.
import { CLASS_BY_ID, ITEM_BY_ID, SHIV_BY_ID, PROFILES, itemByName, operatives } from "../data/index.js";

// A weapon's profile line. The Weapons Reference (p54) has the modifiers; the
// armory entry has the full stat line and rules.
function weaponEntry(item) {
  const r = item.weaponsReference || {};
  const a = item.armoryStats || {};
  return {
    name: item.name,
    stats: [
      ["Range", a.range || r.range],
      ["Firepower", a.firepower || r.firepower],
      ["Armor Test", a.armorTest || r.armorTest],
      ["Hit Modifier", r.hitMod],
      ["Toughness Modifier", r.toughnessMod],
      ["Critical", r.crit],
    ].filter(([, v]) => v && v !== "—"),
    // "Standard-issue" is campaign availability (p96), not a rule of play.
    rules: (item.rules?.bullets || []).filter((b) => !/^Standard-issue/i.test(b)),
  };
}
// An Alien weapon from its own profile page; the Alien Armory fills in any the
// page does not print (the Muton Elite's Alien Grenade).
function alienWeapons(p) {
  const shown = (p.weaponProfilesOnPage || []).map((w) => ({
    name: titleCase(w.name),
    stats: [["Range", w.range], ["Firepower", w.firepower], ["Armor Test", w.armorTest]].filter(([, v]) => v),
    rules: w.notes || [],
  }));
  const names = new Set(shown.map((w) => w.name.toLowerCase()));
  for (const n of p.weaponsCarried || []) {
    const item = itemByName(n);
    if (item && !names.has(item.name.toLowerCase())) shown.push(weaponEntry(item));
  }
  return shown;
}
const titleCase = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\b(Shiv|Mec)\b/g, (m) => m.toUpperCase());

const rule = (name, text) => ({ name, text });

export function unitCard(u) {
  if (u.kind === "alien") {
    const p = PROFILES[u.profileId];
    // The profile's "Weapons" entry is what the figure carries and how it uses
    // it, so it sits with the weapon table, not among the rules.
    const isWeapons = (r) => r.name === "Weapons";
    // "Zombie-spawning" makes a figure the card does not show; the card shows
    // that figure's profile instead of the book's "(see next page)".
    const byName = (n) => Object.values(PROFILES).find((q) => q.name.toLowerCase() === n.toLowerCase());
    const spawns = p.rules.map((r) => /^(.+)-spawning$/.exec(r.name)?.[1]).filter(Boolean).map(byName).filter((q) => q && q.id !== p.id).map((q) => q.id);
    return {
      spawns,
      flavor: p.flavor,
      weapons: alienWeapons(p),
      weaponsText: p.rules.find(isWeapons)?.text,
      rules: p.rules.filter((r) => !isWeapons(r)).map((r) => rule(r.name.replace(/Alien Ability—/, "Alien Ability: "), r.text.replace(/ \(see (next|previous) page\)/g, ""))),
    };
  }
  if (u.kind === "shiv") {
    const s = SHIV_BY_ID[u.shivId];
    return {
      weapons: [weaponEntry(ITEM_BY_ID[u.weaponId])],
      rules: [rule("SHIVs on the Battlefield", s.battlefieldRules.bullets.map((b) => `- ${b}`).join("\n")), ...(s.rulesText || [])
        .filter((t) => s.id !== "shiv" && !/campaign turn|manufactur/i.test(t.text)).map((t) => rule(s.name, t.text))],
    };
  }
  const c = CLASS_BY_ID[u.classId];
  const rules = [];
  // Generic names take the class, so one sheet can list every class's once.
  const cn = titleCase(c.name);
  const named = (n) => (/^(Special Ability|Squad Ability|Class Ability)$/i.test(n) ? `${cn} ${n}` : n);
  for (const a of c.squadAbilities) if (a.text) rules.push(rule(a.name ? `Squad Ability: ${a.name}` : `${cn} Squad Ability`, stripLead(a.text)));
  if (c.squadAbilityNote) rules.push(rule(`${cn} Squad Abilities`, stripLead(c.squadAbilityNote.text)));
  for (const a of c.classAbilities) if (a.text) rules.push(rule(named(a.name), stripLead(a.text)));
  if (u.upgrade) {
    const up = CLASS_BY_ID[u.upgrade];
    for (const a of up.squadAbilities) rules.push(rule(`${titleCase(up.name)}`, stripLead(a.text)));
    if (u.upgrade === "geneModded") for (const a of up.classAbilities) rules.push(rule(a.name, a.text));
    if (u.upgrade === "psi") {
      const ps = operatives.psionicAbilities;
      rules.push(rule("Psionic Abilities", ps.intro.find((i) => i.heading === "Psionic Abilities").text));
      for (const a of ps.abilities) rules.push(rule(titleCase(a.name), a.text));
      rules.push(rule("Resisting Psionics", ps.intro.filter((i) => i.page === 67 && !i.heading?.includes("Abilities")).slice(1, 3).map((i) => i.text).join("\n\n")));
    }
  }
  const kit = [u.armorId, u.itemId, u.extraId].filter(Boolean).map((id) => ITEM_BY_ID[id]);
  for (const k of kit) {
    const b = k.rules?.bullets || [];
    if (b.length && !k.isGrenade) rules.push(rule(k.name, b.map((x) => `- ${x}`).join("\n")));
  }
  const weaponItems = Object.values(u.weapons).map((id) => ITEM_BY_ID[id]);
  const grenade = kit.filter((k) => k.isGrenade);
  return { weapons: [...weaponItems, ...grenade].map(weaponEntry), rules };
}
// "**Squad Ability:** **Sprint**. The operative..." to "The operative...".
function stripLead(t) {
  return t.replace(/^\*\*[^*]+:\*\*\s*(\*\*[^*]+\*\*\.?\s*)?/, "").replace(/^\*\*[^*]+\.\*\*\s*/, "");
}

// A force's sheet prints each rule once. Weapon rules file under the weapon's
// name, so a weapon row in a card points straight at its entry.
export function sheetRules(units) {
  const seen = new Map();
  const add = (name, text) => { const k = `${name}\n${text}`; if (!seen.has(k)) seen.set(k, { name, text }); };
  for (const u of units) {
    const c = unitCard(u);
    for (const w of c.weapons) if (w.rules.length) add(w.name, w.rules.map((r) => `- ${r}`).join("\n"));
    for (const r of c.rules) add(r.name, r.text);
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}
