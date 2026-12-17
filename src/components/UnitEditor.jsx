// The choices that change what a unit costs: class, rank, special class and
// kit for an operative; model and cannon for a SHIV. Aliens come with the
// weapons in their profile (p207), so they have only a name.
import React from "react";
import { FormLayout } from "@astryxdesign/core/FormLayout";
import { Selector } from "@astryxdesign/core/Selector";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Text } from "@astryxdesign/core/Text";
import { HStack } from "@astryxdesign/core/Stack";
import CostToken from "./CostToken.jsx";
import { CLASS_BY_ID, BASE_CLASS_IDS, UPGRADE_IDS, RANKS, SHIVS, itemCost, points } from "../data/index.js";
import { weaponSlots, itemOptions, extraOptions, armorOptions, upgradeCost, shivWeapons } from "../rules/units.js";

const cap = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\bMec\b/, "MEC");
const NONE = "none";

// A Selector whose options each lead with their cost, in the menu and in the
// closed field alike. `choices` is [value, label, cost].
function CostSelector({ label, value, onChange, choices }) {
  const costs = Object.fromEntries(choices.map(([v, , n]) => [v, n]));
  const row = (o) => (
    <HStack gap={2} vAlign="center">
      <CostToken n={costs[o.value]} />
      <Text>{o.label}</Text>
    </HStack>
  );
  return (
    <Selector label={label} value={value} onChange={onChange}
      options={choices.map(([v, l]) => ({ value: v, label: l }))}
      renderOption={row} renderValue={row} />
  );
}
const itemChoice = (i) => [i.id, i.name, itemCost(i)];

export default function UnitEditor({ unit: u, onChange: set }) {
  const nameField = <TextInput label="Name" value={u.name || ""} onChange={(name) => set({ name })} />;
  // Alien figures are never named in the book.
  if (u.kind === "alien") return null;
  if (u.kind === "shiv") {
    return (
      <FormLayout>
        {nameField}
        <CostSelector label="Model" value={u.shivId} onChange={(shivId) => set({ shivId })}
          choices={SHIVS.map((s) => [s.id, s.name, points(s.versusCost)])} />
        <CostSelector label="Weapon" value={u.weaponId} onChange={(weaponId) => set({ weaponId })}
          choices={shivWeapons(u.shivId).map((w) => [w.item.id, w.item.name, w.cost])} />
      </FormLayout>
    );
  }
  const items = itemOptions(u.classId);
  const extras = extraOptions(u.classId);
  const armors = armorOptions(u.classId);
  return (
    <FormLayout>
      {nameField}
      <CostSelector label="Class" value={u.classId} onChange={(classId) => set({ classId })}
        choices={BASE_CLASS_IDS.map((id) => [id, cap(CLASS_BY_ID[id].name), id === "mec" ? upgradeCost("mec") : 0])} />
      <CostSelector label="Rank" value={u.rankId} onChange={(rankId) => set({ rankId })}
        choices={RANKS.map((r) => [r.id, r.name, r.versusCost])} />
      {u.classId !== "mec" && (
        <CostSelector label="Special Class" value={u.upgrade || NONE} onChange={(v) => set({ upgrade: v === NONE ? null : v })}
          choices={[[NONE, "None", 0], ...UPGRADE_IDS.map((id) => [id, cap(CLASS_BY_ID[id].name), upgradeCost(id)])]} />
      )}
      {weaponSlots(u.classId).map((s) => (
        <CostSelector key={s.slot} label={s.slot} value={u.weapons[s.slot]} onChange={(id) => set({ weapons: { ...u.weapons, [s.slot]: id } })}
          choices={s.options.map(itemChoice)} />
      ))}
      {armors.length > 0 && (
        <CostSelector label="Armor" value={u.armorId} onChange={(armorId) => set({ armorId })} choices={armors.map(itemChoice)} />
      )}
      {items.length > 0 && (
        <CostSelector label="Grenade or Gear" value={u.itemId || NONE} onChange={(v) => set({ itemId: v === NONE ? null : v })}
          choices={[[NONE, "None", 0], ...items.map(itemChoice)]} />
      )}
      {extras.length > 0 && (
        <CostSelector label="Smoke Grenade or Medikit" value={u.extraId || NONE} onChange={(v) => set({ extraId: v === NONE ? null : v })}
          choices={[[NONE, "None", 0], ...extras.map(itemChoice)]} />
      )}
    </FormLayout>
  );
}
