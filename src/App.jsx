import React, { useCallback, useEffect, useState } from "react";
import { randomUnits } from "./rules/random.js";
import { Theme } from "@astryxdesign/core/theme";
import { AppShell } from "@astryxdesign/core/AppShell";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Banner } from "@astryxdesign/core/Banner";
import { MoreMenu } from "@astryxdesign/core/MoreMenu";
import { TextInput } from "@astryxdesign/core/TextInput";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { FormLayout } from "@astryxdesign/core/FormLayout";
import { Button } from "@astryxdesign/core/Button";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { useToast } from "@astryxdesign/core/Toast";
import { xcomTheme } from "./theme/built/xcom.js";
import { useRoute, nav, navReplace, homeHref, forceHref } from "./router.js";
import { loadLists, saveLists } from "./store.js";
import { listTitle, rosterReducer, rosterText, DEFAULT_BUDGET, DEFAULT_NAMES } from "./lists.js";
import { uid, withDefaults } from "./rules/units.js";
import Home from "./views/Home.jsx";
import Builder from "./views/Builder.jsx";
import PrintView from "./views/PrintView.jsx";

export default function App() {
  return (
    <Theme theme={xcomTheme}>
      <Shell />
    </Theme>
  );
}

// The force's own settings: its name and the points it is built to.
function EditDialog({ list, isOpen, onOpenChange, onSave }) {
  const [name, setName] = useState(list.name || "");
  const [budget, setBudget] = useState(list.budget);
  useEffect(() => { if (isOpen) { setName(list.name || ""); setBudget(list.budget); } }, [isOpen, list.name, list.budget]);
  const save = () => { onSave({ name: name.trim(), budget: budget || list.budget }); onOpenChange(false); };
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} purpose="form">
      <VStack gap={4} padding={4}>
        <DialogHeader title="Edit Force" onOpenChange={onOpenChange} hasDivider={false} />
        <FormLayout>
          <TextInput label="Name" value={name} onChange={setName} onEnter={save} hasAutoFocus />
          <NumberInput label="Points Limit" value={budget} onChange={setBudget} min={1} max={999} step={25} isIntegerOnly hasNumberSteppers units="pts" />
        </FormLayout>
        <HStack gap={2} hAlign="end">
          <Button label="Cancel" onClick={() => onOpenChange(false)} />
          <Button label="Save" variant="primary" onClick={save} />
        </HStack>
      </VStack>
    </Dialog>
  );
}

// "XCOM Squad 3": the next number not yet used by a force of that side.
function nextName(lists, side) {
  const taken = new Set(Object.values(lists).map((l) => l.name));
  let n = 1;
  while (taken.has(`${DEFAULT_NAMES[side]} ${n}`)) n += 1;
  return `${DEFAULT_NAMES[side]} ${n}`;
}

function Shell() {
  const toast = useToast();
  const route = useRoute();
  // Saved units are checked against the current data, so a stale slot
  // takes its Standard-issue choice instead of showing empty.
  const [lists, setLists] = useState(() => Object.fromEntries(Object.entries(loadLists()).map(([k, l]) => [k, { ...l, units: l.units.map(withDefaults) }])));
  const [pendingDelete, setPendingDelete] = useState(null);
  const [editing, setEditing] = useState(false);
  const [storageFull, setStorageFull] = useState(false);
  useEffect(() => { setStorageFull(!saveLists(lists)); }, [lists]);

  const currentId = route.forceId;
  const current = currentId ? lists[currentId] : null;
  const update = useCallback((patch) => {
    setLists((ls) => (ls[currentId] ? { ...ls, [currentId]: { ...ls[currentId], ...patch, updated: Date.now() } } : ls));
  }, [currentId]);
  const dispatch = useCallback((action) => {
    setLists((ls) => {
      const l = ls[currentId];
      return l ? { ...ls, [currentId]: { ...l, units: rosterReducer(l.units, action), updated: Date.now() } } : ls;
    });
  }, [currentId]);

  // A new force, empty or drawn at random (rules/random.js).
  const create = (side, isRandom = false) => {
    const id = uid();
    const units = isRandom ? randomUnits(side, DEFAULT_BUDGET) : [];
    setLists((ls) => ({ ...ls, [id]: { id, side, name: nextName(ls, side), budget: DEFAULT_BUDGET, units, updated: Date.now() } }));
    nav(forceHref(id));
  };
  const duplicate = () => {
    const id = uid();
    setLists((ls) => ({ ...ls, [id]: { ...current, id, name: `${listTitle(current)} (Copy)`, units: current.units.map((u) => ({ ...u, key: uid() })), updated: Date.now() } }));
    nav(forceHref(id));
  };
  const copyText = async () => {
    try { await navigator.clipboard.writeText(rosterText(current)); toast({ body: "Copied" }); } catch { toast({ body: "Could not copy", type: "error" }); }
  };
  const confirmDelete = () => {
    setLists((ls) => { const n = { ...ls }; delete n[pendingDelete]; return n; });
    setPendingDelete(null);
    nav(homeHref);
  };

  // A link to a force that is gone lands on Forces.
  const view = route.view === "home" || !current ? "home" : route.view;
  useEffect(() => { if (view === "home" && route.view !== "home") navReplace(homeHref); }, [view, route.view]);

  const actions = current && (
    <MoreMenu presentation="adaptive" label="Force options" alignment="end" items={[
      { label: "Edit", onClick: () => setEditing(true) },
      { label: "Duplicate", onClick: duplicate },
      { label: "Copy as text", onClick: copyText },
      { type: "divider" },
      { label: "Delete", variant: "destructive", onClick: () => setPendingDelete(currentId) },
    ]} />
  );

  return (
    <AppShell banner={storageFull ? <Banner status="error" title="Out of space. Changes are not saving." /> : undefined}>
      {view === "home" ? (
        <Home lists={lists} onCreate={create} />
      ) : view === "build" ? (
        <Builder list={current} selectedKey={route.unitKey} dispatch={dispatch} actions={actions} />
      ) : (
        <PrintView list={current} actions={actions} />
      )}
      {current && <EditDialog list={current} isOpen={editing} onOpenChange={setEditing} onSave={update} />}
      <AlertDialog
        isOpen={!!pendingDelete}
        onOpenChange={(o) => { if (!o) setPendingDelete(null); }}
        title={`Delete ${listTitle(lists[pendingDelete] || {})}?`}
        actionLabel="Delete"
        onAction={confirmDelete}
      />
    </AppShell>
  );
}
