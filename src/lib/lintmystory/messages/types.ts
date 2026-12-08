import type { WantForm } from "../types";

type Fn1 = (a: string) => string;

interface Plain { t: string; w: string; s: string }
interface WithArg { t: string; w: string; s: Fn1 }

/** All texts of findings, SPIDR and the improved version for one language. */
export interface Messages {
  q: Fn1;
  parts: { role: string; want: string; benefit: string };
  tpl: { t: string; w: string; s: (miss: string[], pat: string) => string };
  role: { t: string; w: Fn1; s: string };
  minimal: WithArg;
  twice: WithArg;
  dupcrit: WithArg;
  gwdorder: Plain;
  gwdwhen: Plain;
  vmiss: Plain;
  vempty: { t: string; w: (b: string | null | undefined) => string; s: string };
  vq: WithArg;
  ref: WithArg;
  ui: WithArg;
  unclear: WithArg;
  /** D4 (#18): several and/or that only join terms – a question instead of „Zu groß“. */
  multi: { t: string; w: (n: number) => string; s: string };
  big: {
    t: string; w: string; s: (r: string[]) => string;
    conj: (n: number) => string; fmts: (n: number, l: string) => string; chans: (n: number, l: string) => string;
    roles: string; crits: (n: number) => string;
  };
  nocrit: Plain;
  obs: { t: string; w: (n: number, m: number) => string; s: Fn1 };
  gwd: { t: string; w: (n: number, m: number) => string; s: string };
  sing: WithArg;
  impl: { t: string; w: Fn1; s: Fn1 };
  vague: { t: string; w: string; speed: Fn1; ease: Fn1; flex: Fn1; correct: Fn1; other: Fn1 };
  superl: WithArg;
  comp: WithArg;
  loop: WithArg;
  open: WithArg;
  neg: WithArg;
  buzz: WithArg;
  incref: WithArg;
  pron: { t: string; tq: string; w: Fn1; s: Fn1 };
  tags: Record<"vague" | "superl" | "comp" | "loop" | "open" | "neg" | "pron" | "incref" | "buzz", string>;
  story: (role: string, want: string, benefit: string, form: WantForm, kw?: string) => string;
  ph: { role: string; roleGeneric: string; want: string; benefit: string; benefitShort: string };
  gwdPh: string;
  before: Fn1;
  copyCrit: string;
  copyImplicit: string;
  from: Fn1;
  imp: {
    fmt: (step: string, f: string) => string;
    mail: Fn1;
    chan: (step: string, ch: string) => string;
    speed: Fn1;
    ease: Fn1;
    rule: Fn1;
    action: Fn1;
    clause: Fn1;
    /** D2: German want without a verb – name the goal instead of „wenn ich <noun phrase>“. */
    goal: Fn1;
    correct: () => string;
  };
  spidr: {
    pre: (role: string, form: WantForm) => string;
    end: string;
    S: { idea: string; ex: string; sl: (w: string) => string[] };
    P: { idea: string; ex: string };
    I: { idea: string; ex: string; one: (c: string) => string[]; many: (c: string, rest: string) => string[] };
    D: { idea: string; ex: string; rest: Fn1; only: Fn1 };
    R: { idea: string; ex: string; sl: (w: string) => string[] };
  };
}
