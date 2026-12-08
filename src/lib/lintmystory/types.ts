/* Public types of the LintMyStory engine. */

export type Lang = "de" | "en";

/** The ten principles shown as chips. */
export type Principle = "vorlage" | "I" | "N" | "V" | "E" | "S" | "T" | "iso" | "sprache" | "gwd";

export const PRINCIPLE_KEYS: readonly Principle[] = ["vorlage", "I", "N", "V", "E", "S", "T", "iso", "sprache", "gwd"];

/** hinweis = finding (something to fix), frage = question for self-review. */
export type Kind = "hinweis" | "frage";

export type Field = "story" | "criteria";

/** Language smells – these get a placeholder tag in the improved version. */
export type SmellRule = "vague" | "superl" | "comp" | "loop" | "open" | "neg" | "buzz" | "incref" | "pron";

export type RuleId =
  | "tpl" | "role" | "minimal" | "vmiss" | "vempty" | "vq" | "ref" | "ui" | "unclear" | "big" | "multi" | "twice"
  | "nocrit" | "dupcrit" | "obs" | "gwd" | "gwdorder" | "gwdwhen" | "sing" | "impl" | SmellRule;

/** Position in the field the finding refers to (start inclusive, end exclusive). */
export interface Span {
  start: number;
  end: number;
  text: string;
}

export interface Finding {
  id: string;
  principle: Principle;
  rule: RuleId;
  kind: Kind;
  field: Field;
  spans: Span[];
  title: string;
  why: string;
  suggestion: string;
  weight: number;
}

/** How the want fits into the template: plain verb phrase, „dass …“ clause, or English subject clause. */
export type WantForm = "plain" | "dass" | "subj";

export interface ParsedStory {
  role: Span | null;
  want: Span | null;
  benefit: Span | null;
  hasBenefitKw: boolean;
  /** Lower-case benefit keyword as found (damit, so that, um …). */
  benefitKw: string;
  /** The want as it fits into the template sentence. */
  wantOut: string | null;
  wantForm: WantForm;
  /** True when wantOut was rewritten from a free phrasing. */
  transformed: boolean;
  /** English free phrasing as a clause („the rate should be …“). */
  clause: string | null;
}

export interface NonStory {
  type: "bug" | "task";
  signal: string;
}

export type SpidrKey = "S" | "P" | "I" | "D" | "R";

export interface SpidrTechnique {
  k: SpidrKey;
  name: string;
  idea: string;
  example: string;
  hit: boolean;
  signal: string;
  slices: string[];
}

export interface ImplicitCriterion {
  text: string;
  /** The word or phrase of the story the criterion was derived from. */
  from: string;
}

export interface Improved {
  changed: boolean;
  story: string;
  crit: string[];
  implicit: ImplicitCriterion[];
  /** Plain-text version for copying. */
  plain: string;
}

export interface Result {
  lang: Lang;
  hasStory: boolean;
  hasCrit: boolean;
  parsed: ParsedStory | null;
  crit: Span[];
  findings: Finding[];
  nonStory?: NonStory;
  /** Split suggestions; empty unless the story is „too big“. */
  spidr: SpidrTechnique[];
  implicit: ImplicitCriterion[];
  improved: Improved | null;
}

export interface AnalyzeOptions {
  /** Check as a story even if the text looks like a bug report or task. */
  force?: boolean;
}
