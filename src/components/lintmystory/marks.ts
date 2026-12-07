/* Segmenting text for the marking overlays and placeholders. Ported from the prototype (`segs`, `critLines`, `phSegs`). */
import type { Kind } from "@/lib/lintmystory";

export interface Mark {
  start: number;
  end: number;
  kind: Kind;
  /** The active location (clicked card). */
  act?: boolean;
}

export interface Seg {
  text: string;
  /** undefined = plain text */
  mark?: "hin" | "fra" | "act";
}

/** Split text into plain and marked segments. Overlapping marks: the first wins; active marks win at the same start. */
export function segs(text: string, marks: Mark[]): Seg[] {
  const out: Seg[] = [];
  let pos = 0;
  const sorted = marks.slice().sort((a, b) => a.start - b.start || (b.act ? 1 : 0) - (a.act ? 1 : 0));
  for (const m of sorted) {
    if (m.start < pos || m.end <= m.start) continue;
    if (m.start > pos) out.push({ text: text.slice(pos, m.start) });
    out.push({ text: text.slice(m.start, m.end), mark: m.act ? "act" : m.kind === "hinweis" ? "hin" : "fra" });
    pos = m.end;
  }
  /* Zero-width space keeps a trailing newline visible so the overlay grows with the textarea. */
  out.push({ text: text.slice(pos) + "​" });
  return out;
}

export interface CritLine {
  segs: Seg[];
  /** Number of the criterion, empty for blank lines. */
  num: string;
  zebra: boolean;
  /** Rule line below (all but the last line). */
  rule: boolean;
}

/** One block per line of the criteria field: number, rule line and zebra background (no layout effect). */
export function critLines(text: string, marks: Mark[]): CritLine[] {
  const rows = text.split("\n");
  const out: CritLine[] = [];
  let pos = 0;
  let n = 0;
  rows.forEach((line, i) => {
    const a = pos;
    const b = pos + line.length;
    pos = b + 1;
    const lm = marks
      .filter((m) => m.end > a && m.start < b)
      .map((m) => ({ start: Math.max(m.start, a) - a, end: Math.min(m.end, b) - a, kind: m.kind, act: m.act }));
    const filled = line.trim().length > 0;
    if (filled) n++;
    out.push({ segs: segs(line, lm), num: filled ? String(n) : "", zebra: filled && n % 2 === 0, rule: i < rows.length - 1 });
  });
  return out;
}

export interface PhSeg {
  text: string;
  ph: boolean;
}

/** Split a text into plain parts and [placeholders]. */
export function phSegs(t: string): PhSeg[] {
  const out: PhSeg[] = [];
  const re = /\[[^\]]+\]/g;
  let m: RegExpExecArray | null;
  let pos = 0;
  while ((m = re.exec(t)) !== null) {
    if (m.index > pos) out.push({ text: t.slice(pos, m.index), ph: false });
    out.push({ text: m[0], ph: true });
    pos = m.index + m[0].length;
  }
  if (pos < t.length) out.push({ text: t.slice(pos), ph: false });
  return out;
}
