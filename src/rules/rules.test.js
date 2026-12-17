import { test } from "node:test";
import assert from "node:assert/strict";
import { newOperative, newShiv, newAlien, unitPoints, unitStats, unitTitle, withDefaults } from "./units.js";
import { validate } from "./validate.js";

const op = (classId, patch = {}) => withDefaults({ ...newOperative(classId), ...patch });

test("a Squaddie Support with Standard-issue kit costs 10 (p205)", () => {
  assert.equal(unitPoints(op("support")), 10);
});

test("a Heavy pays for its Light Machine Gun and Rocket Launcher (p205)", () => {
  assert.equal(unitPoints(op("heavy")), 10 + 5 + 2);
});

test("a Captain Sniper with a Laser Sniper Rifle and SCOPE", () => {
  const u = op("sniper", { rankId: "captain", weapons: { Rifle: "laser-sniper-rifle" }, itemId: "scope" });
  assert.equal(unitPoints(u), 20 + 4 + 3);
});

test("a MEC Trooper has only Weapon 1, no armor and no item", () => {
  const u = op("mec", { armorId: "titan-armor", itemId: "medikit" });
  assert.deepEqual(Object.keys(u.weapons), ["Weapon 1"]);
  assert.equal(u.armorId, null);
  assert.equal(u.itemId, null);
  assert.equal(unitPoints(u), 10 + 10 + 5);
});

test("operative profiles follow rank, class and labs", () => {
  assert.equal(unitStats(op("support")).initiative, 4);
  assert.equal(unitStats(op("support", { rankId: "lieutenant" })).initiative, 6);
  assert.equal(unitStats(op("heavy")).speed, 4);
  const gm = unitStats(op("assault", { upgrade: "geneModded" }));
  assert.deepEqual([gm.initiative, gm.speed, gm.toughness, gm.morale], [5, 6, 5, 6]);
  assert.equal(unitStats(op("assault", { upgrade: "psi" })).will, 5);
  const mec = unitStats(op("mec"));
  assert.deepEqual([mec.toughness, mec.armor, mec.will, mec.morale], [6, 4, 5, 6]);
  assert.equal(unitStats(op("support", { armorId: "titan-armor" })).armor, 5);
});

test("SHIVs cost their table price plus the cannon (p205)", () => {
  assert.equal(unitPoints(newShiv("shiv")), 25);
  assert.equal(unitPoints({ ...newShiv("hover-shiv"), weaponId: "shiv-plasma-cannon" }), 45);
  assert.equal(unitStats(newShiv("hover-shiv")).damage, 4);
});

test("a second of a class needs one of each first (p206)", () => {
  const list = { side: "xcom", budget: 200, units: [op("heavy"), op("heavy")] };
  assert.match(validate(list).issues.join(" "), /second Heavy needs one each of Support, Sniper and Assault/);
  list.units.push(op("support"), op("sniper"), op("assault"));
  assert.deepEqual(validate(list).issues, []);
});

test("one Lieutenant, one Captain and one Psi Operative (p205)", () => {
  const list = { side: "xcom", budget: 500, units: [op("support", { rankId: "captain" }), op("heavy", { rankId: "captain" })] };
  assert.match(validate(list).issues.join(" "), /one Captain/);
});

test("Alien figure limits (p207)", () => {
  const two = { side: "alien", budget: 500, units: [newAlien("ethereal"), newAlien("sectoid-commander")] };
  assert.deepEqual(validate(two).issues, []);
  two.units.push(newAlien("cyberdisc"));
  assert.match(validate(two).issues.join(" "), /one special figure/);
  assert.equal(validate(two).used, 30 + 24 + 45);
});

test("over the points limit", () => {
  assert.match(validate({ side: "alien", budget: 10, units: [newAlien("thin-man")] }).issues[0], /1 points over/);
});

test("two MEC Troopers or two SHIVs are a note, not an issue (campaign limits)", () => {
  const r = validate({ side: "xcom", budget: 500, units: [newOperative("mec"), newOperative("mec"), newShiv(), newShiv()] });
  assert.equal(r.notes.length, 2);
  assert.ok(!r.issues.some((m) => /MEC|SHIV/.test(m)));
});

test("unnamed units sharing a name are numbered in roster order", () => {
  const units = [newOperative("heavy"), newOperative("sniper"), newOperative("heavy")];
  assert.deepEqual(units.map((u) => unitTitle(u, units)), ["Heavy 1", "Sniper", "Heavy 2"]);
});

test("random forces are legal and inside the limit", async () => {
  const { randomUnits } = await import("./random.js");
  for (const side of ["xcom", "alien"]) {
    for (let seed = 1; seed <= 40; seed += 1) {
      let x = seed; const rand = () => ((x = (x * 16807) % 2147483647) / 2147483647);
      const units = randomUnits(side, 150, rand);
      const r = validate({ side, budget: 150, units });
      assert.ok(units.length > 0, `${side} ${seed} has figures`);
      assert.deepEqual([r.issues, r.notes], [[], []], `${side} ${seed} is legal`);
      assert.ok(r.used <= 150, `${side} ${seed} fits`);
    }
  }
});

test("the Chryssalid card shows the Zombie, not a page reference", async () => {
  const { unitCard } = await import("./text.js");
  const c = unitCard(newAlien("chryssalid"));
  assert.deepEqual(c.spawns, ["zombie"]);
  assert.ok(!c.rules.some((r) => /see next page/.test(r.text)));
});
