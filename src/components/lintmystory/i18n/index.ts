import type { Lang, Principle } from "@/lib/lintmystory";
import { de } from "./de";
import { en } from "./en";
import type { UiTexts } from "./types";

export const UI: Record<Lang, UiTexts> = { de, en };

/** Chip label and full name per principle. Copied from the prototype (`CHIPS`). */
export const CHIPS: Record<Lang, Record<Principle, [string, string]>> = {
  de: { vorlage: ["Story-Vorlage", "Story-Vorlage"], I: ["I", "INVEST Independent"], N: ["N", "INVEST Negotiable"], V: ["V", "INVEST Valuable"], E: ["E", "INVEST Estimable"], S: ["S", "INVEST Small"], T: ["T", "INVEST Testable"], iso: ["ISO 29148", "ISO 29148"], sprache: ["Sprache", "Sprachkriterien"], gwd: ["Gegeben/Wenn/Dann", "Gegeben/Wenn/Dann"] },
  en: { vorlage: ["Story template", "Story template"], I: ["I", "INVEST Independent"], N: ["N", "INVEST Negotiable"], V: ["V", "INVEST Valuable"], E: ["E", "INVEST Estimable"], S: ["S", "INVEST Small"], T: ["T", "INVEST Testable"], iso: ["ISO 29148", "ISO 29148"], sprache: ["Language", "Language criteria"], gwd: ["Given/When/Then", "Given/When/Then"] },
};

export type { UiTexts };
