/* INVEST N: UI elements in the want (Button, Dropdown, Tabelle …) fix the solution too early. */
import { W } from "../wordlists";
import { all, wre } from "../util";
import { draft, type Draft, type RuleContext } from "./context";

export function negotiable({ L, parsed: p }: RuleContext): Draft[] {
  const want = p.want;
  if (!want) return [];
  return all(want.text, wre(W.ui)).map((m) => draft({
    principle: "N", rule: "ui", spans: [{ start: want.start + m.start, end: want.start + m.end, text: m.text }],
    title: L.ui.t, weight: 7, why: L.ui.w, suggestion: L.ui.s(m.text),
  }));
}
