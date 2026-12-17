// The force's page header in two rows: back to Forces, the h1 with its points
// and legality under it, and the force menu; then the Build and Print tabs.
// Issues show in full, never behind a click, because each one is something to
// fix. Notes are campaign limits worth knowing that do not break the list.
import React from "react";
import { LayoutHeader } from "@astryxdesign/core/Layout";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Banner } from "@astryxdesign/core/Banner";
import { IconButton } from "@astryxdesign/core/IconButton";
import { TabList, Tab } from "@astryxdesign/core/TabList";
import { HStack, VStack, StackItem } from "@astryxdesign/core/Stack";
import { useIsPhone } from "../useIsPhone.js";
import { nav, homeHref, forceHref, printHref } from "../router.js";
import { listTitle } from "../lists.js";
import { validate } from "../rules/validate.js";

// Astryx's guidance (Badge, Banner): a state that needs no action is plain
// text, a problem to fix is an error Banner that stays open until fixed, and
// campaign notes are one info Banner.
const Lines = ({ items }) => <VStack gap={1}>{items.map((m) => <Text key={m}>{m}</Text>)}</VStack>;

export function ForceMeta({ list }) {
  const { issues, notes, used } = validate(list);
  return (
    <VStack gap={2}>
      <HStack gap={3} vAlign="center" wrap="wrap">
        <Text hasTabularNumbers weight="semibold">{used}/{list.budget} pts</Text>
        {issues.length === 0 && <Text color="secondary">Legal</Text>}
      </HStack>
      {issues.length > 0 && (
        <Banner status="error" title={issues.length === 1 ? "1 Issue" : `${issues.length} Issues`} collapsible={false}>
          <Lines items={issues} />
        </Banner>
      )}
      {notes.length > 0 && (
        <Banner status="info" title={notes.length === 1 ? "Campaign Note" : "Campaign Notes"} collapsible={false}>
          <Lines items={notes} />
        </Banner>
      )}
    </VStack>
  );
}

export default function ForceHeader({ list, view, actions }) {
  const isPhone = useIsPhone();
  return (
    <LayoutHeader hasDivider padding={4} paddingBlockEnd={0}>
      <VStack gap={2}>
        <HStack gap={2} vAlign="start">
          <IconButton label="Forces" tooltip="Forces" variant="ghost" icon={<Icon icon="chevronLeft" />} onClick={() => nav(homeHref)} />
          <StackItem size="fill">
            <VStack gap={1}>
              <Heading level={isPhone ? 3 : 1} accessibilityLevel={isPhone ? 1 : undefined}>{listTitle(list)}</Heading>
              <ForceMeta list={list} />
            </VStack>
          </StackItem>
          {actions}
        </HStack>
        <TabList value={view} onChange={(v) => nav(v === "print" ? printHref(list.id) : forceHref(list.id))} size={isPhone ? "lg" : "md"} edge="outset">
          <Tab value="build" label="Build" />
          <Tab value="print" label="Print" />
        </TabList>
      </VStack>
    </LayoutHeader>
  );
}
