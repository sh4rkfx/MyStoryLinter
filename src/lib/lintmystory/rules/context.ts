import type { Finding, Lang, ParsedStory, Principle, RuleId, Span } from "../types";
import type { Messages } from "../messages/types";

/** Everything a rule needs. Rules are pure functions of this context. */
export interface RuleContext {
  story: string;
  criteria: string;
  lang: Lang;
  L: Messages;
  parsed: ParsedStory;
  crit: Span[];
  /** The whole story, trimmed. */
  whole: Span | null;
}

/** A finding before ids are assigned. */
export type Draft = Omit<Finding, "id">;

type DraftInput = Pick<Draft, "principle" | "rule" | "title" | "why" | "suggestion"> & Partial<Draft>;

/** Defaults as in the prototype: hint, story field, no spans, weight 5. */
export function draft(o: DraftInput): Draft {
  return { kind: "hinweis", field: "story", spans: [], weight: 5, ...o } as Draft;
}

export type Rule = (ctx: RuleContext) => Draft[];
export type { Principle, RuleId };
