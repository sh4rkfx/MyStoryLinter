/* Regex and span helpers. Ported from the prototype. */
import type { Span } from "./types";

/** Unicode-aware word boundaries so that umlauts work: (?<![\p{L}\p{N}]) … (?![\p{L}\p{N}]). */
export const LB = "(?<![\\p{L}\\p{N}])";
export const LA = "(?![\\p{L}\\p{N}])";

export function esc(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Whole-word regex for a word list; longer entries win. Flags `giu`. */
export function wre(list: readonly string[]): RegExp {
  const l = list.slice().sort((a, b) => b.length - a.length);
  return new RegExp(LB + "(" + l.map(esc).join("|") + ")" + LA, "giu");
}

/** All matches of a global regex as spans. */
export function all(text: string, re: RegExp): Span[] {
  const out: Span[] = [];
  let m: RegExpExecArray | null;
  re.lastIndex = 0;
  while ((m = re.exec(text)) !== null) {
    out.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
    if (!m[0].length) re.lastIndex++;
  }
  return out;
}

export function first(text: string, re: RegExp): Span | null {
  return all(text, re)[0] || null;
}

/** Span of s[a, b) without leading whitespace/punctuation and trailing whitespace/punctuation. */
export function trimSpan(s: string, a: number, b: number): Span | null {
  while (a < b && /[\s,;:.]/.test(s[a])) a++;
  while (b > a && /[\s,;:.!]/.test(s[b - 1])) b--;
  return a < b ? { start: a, end: b, text: s.slice(a, b) } : null;
}

/** Remove case-insensitive duplicates, keep first occurrence. */
export function uniq(a: string[]): string[] {
  const seen = new Set<string>();
  return a.filter((x) => {
    const k = x.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
