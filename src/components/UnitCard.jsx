// A unit's card: the profile and weapon tables as the book sets them (p21
// profile heads, p55 weapon heads), then the names of its rules, each one
// opening its full text.
import React from "react";
import { Table, TableHeader, TableBody, TableRow, TableCell, TableHeaderCell, proportional } from "@astryxdesign/core/Table";
import { HStack } from "@astryxdesign/core/Stack";
import { Heading } from "@astryxdesign/core/Heading";
import Term from "./Term.jsx";
import { Text } from "@astryxdesign/core/Text";
import RichText from "./RichText.jsx";
import { VStack } from "@astryxdesign/core/Stack";
import { Theme } from "@astryxdesign/core/theme";
import { xcomSheetTheme as sheetTheme } from "../theme/built/xcom-sheet.js";
import { unitStats } from "../rules/units.js";
import { PROFILES } from "../data/index.js";
import { unitCard, sheetRules } from "../rules/text.js";

// p21 column heads.
const PROFILE = [
  ["initiative", "Initiative"], ["speed", "Speed"], ["combat", "Combat"], ["toughness", "Toughn."],
  ["morale", "Morale"], ["will", "Will"], ["armor", "Armor"],
];
const WEAPON = ["Range", "Firepower", "Armor Test", "Hit Modifier", "Toughness Modifier", "Critical"];
const show = (k, v) => (v == null ? "—" : k === "speed" ? `${v}”` : String(v));

export { RichText };

// A weapon's card text: its stats, then its special rules.
const weaponText = (w) => [w.stats.map(([l, v]) => `**${l}:** ${v}`).join("  \n"), ...w.rules.map((r) => `- ${r}`)].join("\n\n");
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Weapon names inside the book's "armed with" line open the weapon, plural or not.
function weaponTerms(weapons) {
  if (!weapons.length) return [];
  const byName = new Map(weapons.map((w) => [w.name.toLowerCase(), w]));
  const names = [...byName.keys()].sort((a, b) => b.length - a.length).map(escape);
  return [{
    pattern: new RegExp(`\\b(${names.join("|")})s?\\b`, "gi"),
    render: (m, key) => { const w = byName.get(m[1].toLowerCase()); return <Term key={key} name={m[0]} title={w.name} text={weaponText(w)} isInline />; },
  }];
}

export function ProfileTable({ unit, floor }) {
  const s = unitStats(unit);
  const cols = [...PROFILE, ["damage", unit.kind === "shiv" ? "Damage Capacity" : "Damage Points"]]
    .filter(([k]) => s[k] != null || k === "will");
  return (
    <Table
      density="compact"
      data={[{ id: unit.key, ...s }]}
      idKey="id"
      columns={cols.map(([k, header]) => ({
        key: k, header, align: "center", ...(floor ? { width: proportional(1, { minWidth: floor }) } : null),
        renderCell: (row) => <Text weight="bold" hasTabularNumbers>{show(k, row[k])}</Text>,
      }))}
    />
  );
}

// Sheet tables are composed from cells, so each column is as wide as its
// content (no word breaks inside a head) and the card's width decides nothing.
// Numbers sit centred under heads centred the same way, as the book sets them;
// a first column of names (`hasNameColumn`) stays at the start. Rows stripe so
// a reader keeps their place (zebra striping helped accuracy, A List Apart 2008).
function SheetTable({ heads, rows, hasNameColumn = false }) {
  const align = (j) => (hasNameColumn && j === 0 ? "start" : "center");
  return (
    <Table density="compact" isStriped={rows.length > 1}>
      <TableHeader>
        <TableRow>{heads.map((h, j) => <TableHeaderCell key={[].concat(h).join(" ")} scope="col"><VStack gap={0} hAlign={align(j)}>{[].concat(h).map((line) => <Text key={line} weight="bold">{line}</Text>)}</VStack></TableHeaderCell>)}</TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r, i) => (
          <TableRow key={i}>{r.map((c, j) => <TableCell key={j}><HStack hAlign={align(j)}>{c}</HStack></TableCell>)}</TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
function ProfileSheet({ unit }) {
  const s = unitStats(unit);
  const prof = [...PROFILE, ["damage", unit.kind === "shiv" ? ["Damage", "Capacity"] : ["Damage", "Points"]]].filter(([k]) => s[k] != null || k === "will");
  return <SheetTable heads={prof.map(([, h]) => h)} rows={[prof.map(([k]) => <Text weight="bold" hasTabularNumbers>{show(k, s[k])}</Text>)]} />;
}
function SheetTables({ unit, weapons }) {
  const { weaponsText, spawns = [] } = unitCard(unit);
  const used = WEAPON.filter((l) => weapons.some((w) => w.stats.some(([sl]) => sl === l)));
  // The book's own weapon table heads, two lines where it stacks them (p55).
  const short = { Range: "RANGE", Firepower: "FIREP.", "Armor Test": ["ARMOR", "TEST"], "Hit Modifier": ["HIT", "MOD."], "Toughness Modifier": ["TOUGHN.", "MOD."], Critical: "CRIT." };
  return (
    <Theme theme={sheetTheme}>
      <VStack gap={1}>
        <ProfileSheet unit={unit} />
        {weapons.length > 0 && (
          <SheetTable
            hasNameColumn
            heads={["WEAPON", ...used.map((l) => short[l] || l)]}
            rows={weapons.map((w) => { const st = Object.fromEntries(w.stats); return [<Term name={w.name} text={weaponText(w)} weight="bold" />, ...used.map((l) => <Text hasTabularNumbers>{st[l] ?? "—"}</Text>)]; })}
          />
        )}
        {weaponsText && <RichText inlinePlugins={weaponTerms(weapons)}>{weaponsText}</RichText>}
        {spawns.map((id) => (
          <VStack key={id} gap={1}>
            <Text weight="bold">{PROFILES[id].name}</Text>
            <ProfileSheet unit={{ kind: "alien", profileId: id }} />
          </VStack>
        ))}
      </VStack>
    </Theme>
  );
}

// Names in the tables open their rules. The sheet card lists its rule names
// and the sheet's Rules section prints each rule once; the screen card prints
// every rule in full under the tables, so nothing is only in a hover card.
export default function UnitCard({ unit, level = 3, isSheet = false }) {
  const card = unitCard(unit);
  if (isSheet) {
    // Two entries can share a name (Support has two Special Abilities).
    const byName = new Map();
    for (const r of card.rules) byName.set(r.name, byName.has(r.name) ? `${byName.get(r.name)}\n\n${r.text}` : r.text);
    const names = [...byName.keys()];
    return (
      <VStack gap={2}>
        <SheetTables unit={unit} weapons={card.weapons} />
        {names.length > 0 && (
          <HStack gap={1} wrap="wrap" vAlign="baseline">
            <Text weight="bold">Rules:</Text>
            {names.map((n, i) => (
              <HStack key={n} gap={0} vAlign="baseline">
                <Term name={n} text={byName.get(n)} />
                {i < names.length - 1 && <Text>,</Text>}
              </HStack>
            ))}
          </HStack>
        )}
      </VStack>
    );
  }
  const rules = sheetRules([unit]);
  return (
    <VStack gap={5}>
      {card.flavor && <RichText>{card.flavor}</RichText>}
      <SheetTables unit={unit} weapons={card.weapons} />
      {rules.length > 0 && (
        <VStack gap={3}>
          <Heading level={level}>Rules</Heading>
          {rules.map((r) => (
            <VStack key={`${r.name}\n${r.text}`} gap={1}>
              <Text weight="bold">{r.name}</Text>
              <RichText>{r.text}</RichText>
            </VStack>
          ))}
        </VStack>
      )}
    </VStack>
  );
}
