// Saved forces, built on the Astryx `library` card grid page template
// (src/templates/library.tsx): a header with the h1, then a reflowing grid of
// cards. Each card is a link to its force.
import React from "react";
import { Layout, LayoutHeader, LayoutContent } from "@astryxdesign/core/Layout";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack, VStack, StackItem } from "@astryxdesign/core/Stack";
import { useIsPhone } from "../useIsPhone.js";
import { listTitle } from "../lists.js";
import { forceHref } from "../router.js";
import { Icon } from "@astryxdesign/core/Icon";
import Dice from "../icons/Dice.jsx";
import { validate } from "../rules/validate.js";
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
              <Button label="New XCOM Squad" onClick={() => onCreate("xcom")} />
              <Button label="New Alien Force" onClick={() => onCreate("alien")} />
              <Button label="Random XCOM Squad" icon={<Icon icon={Dice} />} onClick={() => onCreate("xcom", true)} />
              <Button label="Random Alien Force" icon={<Icon icon={Dice} />} onClick={() => onCreate("alien", true)} />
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
                    <Text hasTabularNumbers weight="semibold">{validate(l).used}/{l.budget} pts</Text>
                    {l.units.length > 0 && <Text color="secondary">{l.units.map((u) => unitTitle(u, l.units)).join(", ")}</Text>}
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
