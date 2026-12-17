// The catalogue: XCOM adds an operative of a class or a SHIV; Aliens add a
// figure from ALIEN FORCES COSTS (p206), grouped as the book groups them.
// Each tile shows the profile, so a choice is made with the numbers in view.
import React from "react";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack, VStack, StackItem } from "@astryxdesign/core/Stack";
import { useIsPhone } from "../useIsPhone.js";
import CostToken from "./CostToken.jsx";
import { ProfileTable } from "./UnitCard.jsx";
import { CLASS_BY_ID, BASE_CLASS_IDS, SHIVS, ALIEN_ENTRIES, ALIEN_GROUPS, PROFILES } from "../data/index.js";
import { newOperative, newShiv, newAlien, unitPoints } from "../rules/units.js";

const cap = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\bMec\b/, "MEC");

function Tile({ title, unit, onAdd }) {
  return (
    <ClickableCard label={`Add ${title}`} onClick={() => onAdd(unit)} elevation="low" height="100%">
      <VStack gap={3}>
        <HStack gap={2} vAlign="center">
          <CostToken n={unitPoints(unit)} />
          <StackItem size="fill"><Heading level={4}>{title}</Heading></StackItem>
        </HStack>
        <ProfileTable unit={unit} />
      </VStack>
    </ClickableCard>
  );
}

export default function AddUnitDialog({ side, isOpen, onOpenChange, onAdd }) {
  const isPhone = useIsPhone();
  const groups = side === "xcom"
    ? [
        ["Operatives", BASE_CLASS_IDS.map((id) => [cap(CLASS_BY_ID[id].name), newOperative(id)])],
        ["SHIVs", SHIVS.map((s) => [s.name, newShiv(s.id)])],
      ]
    : ALIEN_GROUPS.map(([g, label]) => [label, ALIEN_ENTRIES.filter((e) => e.group === g).map((e) => [PROFILES[e.profileId].name, newAlien(e.profileId)])]);
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} width={960} {...(isPhone ? { variant: "fullscreen", maxHeight: "100dvh" } : null)}>
      <Layout
        header={<DialogHeader title={side === "xcom" ? "Add to Squad" : "Add to Force"} onOpenChange={onOpenChange} hasDivider={false} />}
        content={
          <LayoutContent>
            <VStack gap={6}>
              {groups.map(([label, tiles]) => (
                <VStack key={label} gap={3}>
                  <Heading level={3}>{label}</Heading>
                  <Grid columns={isPhone ? 1 : { minWidth: 280, max: 3 }} gap={3}>
                    {tiles.map(([title, unit]) => <Tile key={title} title={title} unit={unit} onAdd={onAdd} />)}
                  </Grid>
                </VStack>
              ))}
            </VStack>
          </LayoutContent>
        }
      />
    </Dialog>
  );
}
