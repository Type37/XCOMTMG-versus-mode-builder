// Print, on the Astryx `blank` page template (src/templates/blank.tsx): one
// content region holding one card per unit with its full profile, weapons and
// rules, so the sheet is all a player needs at the table. The on-screen copy
// and the printed copy are the same cards; the printed copy sits outside the
// app (PrintSheet) so the app leaves the page flow when printing.
import React, { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Theme } from "@astryxdesign/core/theme";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { HStack, VStack, StackItem } from "@astryxdesign/core/Stack";
import { xcomTheme } from "../theme/built/xcom.js";
import { useIsPhone } from "../useIsPhone.js";
import ForceHeader from "../components/ForceHeader.jsx";
import UnitCard from "../components/UnitCard.jsx";
import { listTitle, SIDES } from "../lists.js";
import { validate } from "../rules/validate.js";
import { unitPoints, unitTitle, unitSubtitle } from "../rules/units.js";
import { sheetRules } from "../rules/text.js";
import { RichText } from "../components/UnitCard.jsx";

// Rules flow down n columns in alphabetical order, each column holding about
// the same amount of text, so no entry waits for a taller neighbour.
function splitColumns(rules, n) {
  if (n === 1) return [rules];
  const total = rules.reduce((t, r) => t + r.name.length + r.text.length, 0);
  const cols = Array.from({ length: n }, () => []);
  let run = 0;
  for (const r of rules) {
    cols[Math.min(n - 1, Math.floor((run / total) * n))].push(r);
    run += r.name.length + r.text.length;
  }
  return cols;
}

function Sheet({ list, ruleColumns, cardColumns }) {
  const { used } = validate(list);
  return (
    <VStack gap={4}>
      <HStack gap={3} vAlign="center" wrap="wrap">
        <StackItem size="fill"><Heading level={2}>{listTitle(list)}</Heading></StackItem>
        <Text weight="semibold">{SIDES[list.side]}</Text>
        <Text hasTabularNumbers weight="semibold">{used}/{list.budget} pts</Text>
      </HStack>
      <Grid columns={cardColumns} gap={3}>
        {list.units.map((u) => (
          <Card key={u.key} padding={2}>
            <VStack gap={1}>
              <HStack gap={2} vAlign="baseline">
                <Heading level={3}>{unitTitle(u, list.units)}</Heading>
                <StackItem size="fill"><Text color="secondary">{unitSubtitle(u)}</Text></StackItem>
                <Text hasTabularNumbers weight="bold">{unitPoints(u)} pts</Text>
              </HStack>
              <UnitCard unit={u} isSheet />
            </VStack>
          </Card>
        ))}
      </Grid>
      <Heading level={2}>Rules</Heading>
      <HStack gap={4} vAlign="start" wrap={ruleColumns === 1 ? "wrap" : undefined}>
        {splitColumns(sheetRules(list.units), ruleColumns).map((col, i) => (
          <StackItem key={i} size="fill">
            <VStack gap={3}>
              {col.map((r) => (
                <VStack key={`${r.name}${r.text}`} gap={0.5}>
                  <Text weight="bold">{r.name}</Text>
                  <RichText>{r.text}</RichText>
                </VStack>
              ))}
            </VStack>
          </StackItem>
        ))}
      </HStack>
    </VStack>
  );
}

function PrintSheet({ children }) {
  const host = useMemo(() => {
    const el = document.createElement("div");
    el.className = "xv-print";
    el.setAttribute("aria-hidden", "true");
    return el;
  }, []);
  useEffect(() => {
    document.body.appendChild(host);
    return () => host.remove();
  }, [host]);
  return createPortal(<Theme theme={xcomTheme} mode="light">{children}</Theme>, host);
}

export default function PrintView({ list, actions }) {
  const isPhone = useIsPhone();
  const printButton = <Button label="Print" variant="primary" onClick={() => window.print()} isDisabled={!list.units.length} />;
  return (
    <>
      <Layout
        height="fill"
        contentWidth={1200}
        header={<ForceHeader list={list} view="print" actions={<HStack gap={2} vAlign="center">{printButton}{actions}</HStack>} />}
        content={
          <LayoutContent role="main" padding={4}>
            {list.units.length > 0 && <Sheet list={list} ruleColumns={isPhone ? 1 : 2} cardColumns={isPhone ? 1 : 2} />}
          </LayoutContent>
        }
      />
      {list.units.length > 0 && <PrintSheet><Sheet list={list} ruleColumns={2} cardColumns={2} /></PrintSheet>}
    </>
  );
}
