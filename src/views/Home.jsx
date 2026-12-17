// Saved forces, built on the Astryx `library` card grid page template
// (src/templates/library.tsx): a header with the h1, then a reflowing grid of
// cards. Each card is a link to its force.
import React from "react";
import { Layout, LayoutHeader, LayoutContent } from "@astryxdesign/core/Layout";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { ButtonGroup } from "@astryxdesign/core/ButtonGroup";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Timestamp } from "@astryxdesign/core/Timestamp";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack, VStack, StackItem } from "@astryxdesign/core/Stack";
import { useIsPhone } from "../useIsPhone.js";
import { listTitle } from "../lists.js";
import { forceHref } from "../router.js";
import { Icon } from "@astryxdesign/core/Icon";
import Dice from "../icons/Dice.jsx";
import { ForceStatus } from "../components/ForceHeader.jsx";
import { unitTitle } from "../rules/units.js";

export default function Home({ lists, onCreate }) {
  const pad = useIsPhone() ? 4 : 6;
  const all = Object.values(lists).sort((a, b) => (b.updated || 0) - (a.updated || 0));
  return (
    <Layout
      header={
        <LayoutHeader hasDivider padding={pad}>
          <HStack gap={4} vAlign="center" wrap="wrap">
            <StackItem size="fill"><Heading level={1}>XCOM Versus</Heading></StackItem>
            <HStack gap={2} wrap="wrap">
              <ButtonGroup label="XCOM Squad">
                <Button label="New XCOM Squad" onClick={() => onCreate("xcom")} />
                <IconButton label="Random XCOM Squad" tooltip="Random XCOM Squad" icon={<Icon icon={Dice} />} onClick={() => onCreate("xcom", true)} />
              </ButtonGroup>
              <ButtonGroup label="Alien Force">
                <Button label="New Alien Force" onClick={() => onCreate("alien")} />
                <IconButton label="Random Alien Force" tooltip="Random Alien Force" icon={<Icon icon={Dice} />} onClick={() => onCreate("alien", true)} />
              </ButtonGroup>
            </HStack>
          </HStack>
        </LayoutHeader>
      }
      content={
        <LayoutContent role="main" padding={pad}>
          {all.length > 0 && (
            <Grid columns={{ minWidth: 280, max: 6 }} gap={4}>
              {all.map((l) => (
                <ClickableCard key={l.id} label={listTitle(l)} href={forceHref(l.id)} elevation="low" height="100%">
                  <VStack gap={2}>
                    <Heading level={2}>{listTitle(l)}</Heading>
                    <ForceStatus list={l} />
                    {l.units.length > 0 && <Text color="secondary">{l.units.map((u) => unitTitle(u, l.units)).join(", ")}</Text>}
                    {l.updated && <Timestamp value={l.updated} format="relative" hasTooltip={false} />}
                  </VStack>
                </ClickableCard>
              ))}
            </Grid>
          )}
        </LayoutContent>
      }
    />
  );
}
