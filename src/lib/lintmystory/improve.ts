/* Improved version: only safe rewrites, placeholders in square brackets. Ported from the prototype. */
import type { Field, Finding, ImplicitCriterion, Improved, Lang, ParsedStory, SmellRule, Span } from "./types";
import { MSG } from "./messages";
import { isGwd, observable } from "./helpers";

function startsWithRole(s: string): boolean {
  return /^\s*(als|as)\s+/iu.test(s);
}

export function improve(lang: Lang, s: string, p: ParsedStory, crit: Span[], f: Finding[], imp: ImplicitCriterion[]): Improved {
  const L = MSG[lang];
  let changed = false;
  /* Insert the placeholder tag of each language finding right after its span. */
  const annotate = (text: string, base: number, field: Field): string => {
    const ins: { at: number; tag: string }[] = [];
    f.forEach((x) => {
      if (x.field !== field || x.principle !== "sprache" || x.kind === "frage") return; // D6: questions add no placeholder
      const sp = x.spans[0];
      if (!sp || sp.start < base || sp.end > base + text.length) return;
      ins.push({ at: sp.end - base, tag: L.tags[x.rule as SmellRule] });
    });
    ins.sort((a, b) => b.at - a.at);
    ins.forEach((i) => { text = text.slice(0, i.at) + " " + i.tag + text.slice(i.at); changed = true; });
    return text;
  };
  let role = p.role ? p.role.text : L.ph.role;
  if (!p.role) changed = true;
  if (f.some((x) => x.rule === "role")) { role = L.ph.roleGeneric; changed = true; }
  const t = s.trim();
  let want: string;
  if (p.want && !p.transformed) {
    const off = (p.wantOut || "").length - p.want.text.length;
    want = (p.wantOut || "").slice(0, off) + annotate(p.want.text, p.want.start, "story");
  } else if (p.want) want = p.wantOut || "";
  else want = p.role ? L.ph.want : annotate(t.replace(/[.!]+$/, ""), s.indexOf(t), "story");
  if (!p.want || !startsWithRole(s)) changed = true;
  let ben: string;
  if (!p.benefit || f.some((x) => x.rule === "vempty")) { ben = L.ph.benefit; changed = true; }
  else ben = annotate(p.benefit.text, p.benefit.start, "story");
  const storyOut = L.story(role, want, ben, p.wantForm, ben === L.ph.benefit ? "" : p.benefitKw);
  let critOut = crit.map((k) => {
    if (!observable(k.text) || !isGwd(k.text)) { changed = true; return L.gwdPh + L.before(k.text); }
    return annotate(k.text, k.start, "criteria");
  });
  if (!crit.length && !imp.length) { critOut = [L.gwdPh]; changed = true; }
  if (imp.length) changed = true;
  let plain = storyOut + "\n\n" + L.copyCrit + "\n" + critOut.map((x) => "- " + x).join("\n");
  if (imp.length) plain += "\n\n" + L.copyImplicit + "\n" + imp.map((x) => "- " + x.text + " (" + L.from(x.from) + ")").join("\n");
  return { changed, story: storyOut, crit: critOut, implicit: imp, plain };
}
