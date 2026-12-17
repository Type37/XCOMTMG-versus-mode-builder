// A cost, in one style everywhere: a grey "N pts" chip ("1 pt") at the start of the line
// (Xenos decision). Nothing costs nothing, so a free choice has no chip.
import React from "react";
import { Token } from "@astryxdesign/core/Token";

export default function CostToken({ n }) {
  if (!n) return null;
  return <Token label={`${n} ${n === 1 ? "pt" : "pts"}`} color="gray" size="sm" />;
}
