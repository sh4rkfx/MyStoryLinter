import type { Lang } from "./types";

/** Detect German or English by counting frequent function words. Ties go to German. */
export function detectLang(t: string): Lang {
  const en = (t.match(/(?<![\p{L}])(the|and|i|want|so|that|to|as|an?|of|with|is|it|when|then|given|should)(?![\p{L}])/giu) || []).length;
  const de = (t.match(/(?<![\p{L}])(der|die|das|und|ich|möchte|damit|mit|ist|nicht|als|zu|eine?|wenn|dann|gegeben|soll)(?![\p{L}])/giu) || []).length;
  return en > de ? "en" : "de";
}
