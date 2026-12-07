/* Source and code of each principle, shown on finding cards. Copied verbatim from the prototype (`SRCS`, `CODES`). */
import type { Lang, Principle } from "./types";

export const SOURCES: Record<Lang, Record<Principle, string>> = {
  de: { vorlage: "Story-Vorlage – Connextra, 2001; Mike Cohn, 2004",
    I: "INVEST: Independent – Bill Wake, 2003", N: "INVEST: Negotiable – Bill Wake, 2003", V: "INVEST: Valuable – Bill Wake, 2003",
    E: "INVEST: Estimable – Bill Wake, 2003", S: "INVEST: Small – Bill Wake, 2003", T: "INVEST: Testable – Bill Wake, 2003",
    iso: "ISO/IEC/IEEE 29148 – Merkmale einzelner Anforderungen", sprache: "ISO/IEC/IEEE 29148 – Sprachkriterien (Requirements Smells)", gwd: "Gegeben/Wenn/Dann – Dan North, BDD, 2006" },
  en: { vorlage: "Story template – Connextra, 2001; Mike Cohn, 2004",
    I: "INVEST: Independent – Bill Wake, 2003", N: "INVEST: Negotiable – Bill Wake, 2003", V: "INVEST: Valuable – Bill Wake, 2003",
    E: "INVEST: Estimable – Bill Wake, 2003", S: "INVEST: Small – Bill Wake, 2003", T: "INVEST: Testable – Bill Wake, 2003",
    iso: "ISO/IEC/IEEE 29148 – characteristics of individual requirements", sprache: "ISO/IEC/IEEE 29148 – language criteria (requirements smells)", gwd: "Given/When/Then – Dan North, BDD, 2006" }
};

export const CODES: Record<Lang, Record<Principle, string>> = {
  de: { vorlage: "VORLAGE", I: "INVEST · I", N: "INVEST · N", V: "INVEST · V", E: "INVEST · E", S: "INVEST · S", T: "INVEST · T", iso: "ISO 29148", sprache: "SPRACHE", gwd: "G/W/D" },
  en: { vorlage: "TEMPLATE", I: "INVEST · I", N: "INVEST · N", V: "INVEST · V", E: "INVEST · E", S: "INVEST · S", T: "INVEST · T", iso: "ISO 29148", sprache: "LANGUAGE", gwd: "G/W/T" }
};
