/**
 * Teaser texts. Fixed by the brief (section 1 and 6): eyebrow (DE), name, core sentence, promise names (DE),
 * „Story prüfen“, „Die Prinzipien ansehen“. Written for the teaser (the prototype has no teaser artboards):
 * the principles sentence, the promise descriptions, and all English texts except „no sign-in“ (prototype footer).
 */
export type TeaserLang = "de" | "en";

export interface TeaserTexts {
  eyebrow: string;
  core: string;
  principles: string;
  promisesAria: string;
  promises: [name: string, text: string][];
  cta: string;
  principlesLink: string;
  excerptAria: string;
  count: (shown: number, total: number) => string;
  more: (n: number) => string;
}

export const TEASER: Record<TeaserLang, TeaserTexts> = {
  de: {
    eyebrow: "Werkzeug · kostenlos · ohne Anmeldung",
    core: "Die zweite Meinung zu deiner User Story.",
    principles: "Prüft Story und Akzeptanzkriterien gegen die Story-Vorlage, INVEST, ISO\u00a029148 und Gegeben/Wenn/Dann – auch Stories, die eine KI geschrieben hat.",
    promisesAria: "Versprechen",
    promises: [
      ["Nachvollziehbar", "Jeder Hinweis nennt Regel, Quelle und einen konkreten Vorschlag."],
      ["Verlässlich", "Gleiche Eingabe, gleiches Ergebnis. Regelbasiert, ohne KI."],
      ["Privat", "Kein Text verlässt dein Gerät."],
    ],
    cta: "Story prüfen",
    principlesLink: "Die Prinzipien ansehen",
    excerptAria: "Ausschnitt einer echten Prüfung",
    count: (s, t) => `${s} von ${t} Hinweisen`,
    more: (n) => `+ ${n} weitere`,
  },
  en: {
    eyebrow: "Tool · free · no sign-in",
    core: "A second opinion on your user story.",
    principles: "Checks story and acceptance criteria against the story template, INVEST, ISO\u00a029148 and Given/When/Then – including stories an AI wrote.",
    promisesAria: "Promises",
    promises: [
      ["Traceable", "Every finding names rule, source and a concrete suggestion."],
      ["Reliable", "Same input, same result. Rule-based, no AI."],
      ["Private", "No text leaves your device."],
    ],
    cta: "Check a story",
    principlesLink: "See the principles",
    excerptAria: "Excerpt of a real check",
    count: (s, t) => `${s} of ${t} findings`,
    more: (n) => `+ ${n} more`,
  },
};

export interface ExcerptFinding {
  /** Chip label of the principle, as on the page. */
  code: string;
  principle: string;
  title: string;
  /** Marked text in the story, in order. */
  marks: string[];
}

/**
 * A real check, stored as data so the teaser needs no engine. `Teaser.test.tsx` compares it with `analyze()`.
 * Story sentence from the brief, section 3.3 (exactly 6 findings).
 */
export const EXCERPT: Record<TeaserLang, { story: string; total: number; findings: ExcerptFinding[] }> = {
  de: {
    story: "Als User möchte ich Rechnungen schnell als PDF und Excel exportieren, damit es einfacher ist.",
    total: 6,
    findings: [
      { code: "S", principle: "S", title: "Zu groß", marks: ["Rechnungen schnell als PDF und Excel exportieren"] },
      { code: "T", principle: "T", title: "Keine Akzeptanzkriterien", marks: [] },
      { code: "V", principle: "V", title: "Nutzen ist leer", marks: ["es einfacher ist"] },
      { code: "Story-Vorlage", principle: "vorlage", title: "Rolle zu allgemein", marks: ["User"] },
    ],
  },
  en: {
    story: "As a user I want to export invoices quickly as PDF and Excel so that it is easier.",
    total: 6,
    findings: [
      { code: "S", principle: "S", title: "Too big", marks: ["export invoices quickly as PDF and Excel"] },
      { code: "T", principle: "T", title: "No acceptance criteria", marks: [] },
      { code: "V", principle: "V", title: "Benefit is empty", marks: ["it is easier"] },
      { code: "Story template", principle: "vorlage", title: "Role too generic", marks: ["a user"] },
    ],
  },
};
