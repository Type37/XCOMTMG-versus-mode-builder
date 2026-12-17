// Built on the Astryx `settings-sidebar` page template
// (src/templates/settings-sidebar.tsx): a nav panel at the start (the roster),
// the selected item's pane beside it, and a nav-to-detail drill-down on a
// compact screen with a back Button beside the detail's title.
//
// Responsive contract:
//   wider than compact   roster LayoutPanel | unit pane          Layout start + content
//   compact (Astryx)     one region: the roster, or the unit with a back Toolbar
//                        useIsPhone (DEFAULT_COMPACT_DEFINITION)
import React, { useEffect, useState } from "react";
import { Layout, LayoutContent, LayoutPanel } from "@astryxdesign/core/Layout";
import { Toolbar } from "@astryxdesign/core/Toolbar";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { List, ListItem } from "@astryxdesign/core/List";
import { MoreMenu } from "@astryxdesign/core/MoreMenu";
import { HStack, VStack, StackItem } from "@astryxdesign/core/Stack";
import { useToast } from "@astryxdesign/core/Toast";
import { useIsPhone } from "../useIsPhone.js";
import { nav, navReplace, forceHref, unitHref } from "../router.js";
import { unitPoints, unitTitle, unitSubtitle, uid } from "../rules/units.js";
import ForceHeader from "../components/ForceHeader.jsx";
import AddUnitDialog from "../components/AddUnitDialog.jsx";
import UnitEditor from "../components/UnitEditor.jsx";
import UnitCard from "../components/UnitCard.jsx";

function UnitMenu({ list, unit, index, dispatch, onRemove }) {
  const total = list.units.length;
  return (
    <MoreMenu presentation="adaptive" label={`${unitTitle(unit, list.units)} options`} alignment="end" items={[
      { label: "Move up", isDisabled: index === 0, onClick: () => dispatch({ type: "move", key: unit.key, delta: -1 }) },
      { label: "Move down", isDisabled: index === total - 1, onClick: () => dispatch({ type: "move", key: unit.key, delta: 1 }) },
      { label: "Duplicate", onClick: () => { const newKey = uid(); dispatch({ type: "dup", key: unit.key, newKey }); nav(unitHref(list.id, newKey)); } },
      { type: "divider" },
      { label: "Remove", variant: "destructive", onClick: () => onRemove(unit, index) },
    ]} />
  );
}

function UnitPane({ list, unit, index, dispatch, onRemove, isNarrow }) {
  return (
    <VStack gap={8}>
      <VStack gap={4}>
        <HStack gap={3} vAlign="start">
          <StackItem size="fill">
            <VStack gap={1}>
              {!isNarrow && <Heading level={2}>{unitTitle(unit, list.units)}</Heading>}
              <HStack gap={3} wrap="wrap">
                <Text weight="semibold">{unitSubtitle(unit)}</Text>
                <Text hasTabularNumbers weight="semibold">{unitPoints(unit)} pts</Text>
              </HStack>
            </VStack>
          </StackItem>
          {!isNarrow && <UnitMenu list={list} unit={unit} index={index} dispatch={dispatch} onRemove={onRemove} />}
        </HStack>
        <UnitEditor unit={unit} onChange={(patch) => dispatch({ type: "set", key: unit.key, patch })} />
      </VStack>
      <UnitCard unit={unit} />
    </VStack>
  );
}

export default function Builder({ list, selectedKey, dispatch, actions }) {
  const toast = useToast();
  const isNarrow = useIsPhone();
  const [addOpen, setAddOpen] = useState(false);
  const { units } = list;
  const selIndex = units.findIndex((u) => u.key === selectedKey);
  const sel = selIndex >= 0 ? units[selIndex] : null;

  // Side by side, the first unit is open, as in the template.
  useEffect(() => {
    if (!isNarrow && !sel && units.length) navReplace(unitHref(list.id, units[0].key));
  }, [isNarrow, sel, units, list.id]);

  const removeUnit = (u, i) => {
    const title = unitTitle(u, units);
    dispatch({ type: "del", key: u.key });
    nav(forceHref(list.id));
    toast({
      body: `${title} removed`,
      endContent: <Button label="Undo" size="sm" variant="ghost" onClick={() => dispatch({ type: "insertAt", unit: u, index: i })} />,
      isAutoHide: false,
    });
  };

  const navList = (
    <VStack gap={4} paddingBlock={4} paddingInline={3}>
      <HStack gap={2} vAlign="center" paddingInline={1}>
        <StackItem size="fill"><Heading level={2}>{list.side === "xcom" ? "Squad" : "Force"}</Heading></StackItem>
        <Button label="Add" variant="primary" size={isNarrow ? "md" : "sm"} onClick={() => setAddOpen(true)} />
      </HStack>
      {units.length > 0 && (
        <List density="spacious">
          {units.map((u) => (
            <ListItem
              key={u.key}
              href={unitHref(list.id, u.key)}
              label={unitTitle(u, units)}
              description={<Text type="supporting" color="secondary">{unitSubtitle(u)}</Text>}
              endContent={
                <HStack gap={2} vAlign="center">
                  <Text hasTabularNumbers weight="semibold">{unitPoints(u)} pts</Text>
                  {isNarrow && <Icon icon="chevronRight" size="sm" color="secondary" />}
                </HStack>
              }
              isSelected={!isNarrow && u.key === selectedKey}
              aria-current={!isNarrow && u.key === selectedKey ? "page" : undefined}
            />
          ))}
        </List>
      )}
    </VStack>
  );

  const addDialog = (
    <AddUnitDialog
      side={list.side}
      isOpen={addOpen}
      onOpenChange={setAddOpen}
      onAdd={(unit) => {
        const u = { ...unit, key: uid() };
        dispatch({ type: "add", unit: u });
        setAddOpen(false);
        nav(unitHref(list.id, u.key));
      }}
    />
  );

  // Compact, roster view: only the roster, full width, as in the template.
  if (isNarrow && !sel) {
    return (
      <>
        <Layout
          height="fill"
          header={<ForceHeader list={list} view="build" actions={actions} />}
          content={<LayoutContent role="main" padding={2}>{navList}</LayoutContent>}
        />
        {addDialog}
      </>
    );
  }

  return (
    <>
      <Layout
        height="fill"
        contentWidth={1200}
        header={isNarrow ? undefined : <ForceHeader list={list} view="build" actions={actions} />}
        start={isNarrow ? undefined : <LayoutPanel hasDivider padding={0} label="Roster">{navList}</LayoutPanel>}
        content={
          <LayoutContent role="main" padding={4}>
            <VStack gap={0}>
              {isNarrow && (
                <Toolbar
                  label={`Back to ${list.side === "xcom" ? "Squad" : "Force"}, ${unitTitle(sel, units)}`}
                  gap={2}
                  startContent={
                    <>
                      <IconButton label="Back" tooltip="Back" variant="ghost" size="sm" icon={<Icon icon="chevronLeft" size="sm" />} onClick={() => nav(forceHref(list.id))} />
                      <Heading level={2} accessibilityLevel={1}>{unitTitle(sel, units)}</Heading>
                    </>
                  }
                  endContent={<UnitMenu list={list} unit={sel} index={selIndex} dispatch={dispatch} onRemove={removeUnit} />}
                />
              )}
              {sel && <UnitPane key={sel.key} list={list} unit={sel} index={selIndex} dispatch={dispatch} onRemove={removeUnit} isNarrow={isNarrow} />}
            </VStack>
          </LayoutContent>
        }
      />
      {addDialog}
    </>
  );
}
