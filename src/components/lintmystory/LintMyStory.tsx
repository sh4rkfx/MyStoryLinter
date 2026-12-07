"use client";
/* LintMyStory page. The check runs only in this component, in the browser. No network calls with user text. */
import { useEffect, useMemo, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { analyze, parseCriteria, splitBlock, type Field, type Finding, type Lang, type Principle } from "@/lib/lintmystory";
import { REMEMBER_INPUT, STORAGE_KEY } from "./config";
import { CHIPS, UI } from "./i18n";
import type { Mark } from "./marks";
import { CritEditor, StoryEditor } from "./Editors";
import { FindingCard } from "./FindingCard";
import { Improved } from "./Improved";
import { Principles } from "./Principles";
import { SpidrPanel } from "./SpidrPanel";
import { Tooltip } from "./Tooltip";
import { ChevronIcon, SectionToggleIcon, StatusIcon } from "./Icons";
import { cardKey, chips as chipViews, lead as leadText, shorten, summary as summaryText } from "./view";
import s from "./LintMyStory.module.css";

type UiLangChoice = "auto" | Lang;

interface SplitUndo {
  n: number;
  prevStory: string;
  prevCrit: string;
  raw: string;
  a: number;
  b: number;
}

export interface LintMyStoryProps {
  /** Language of the page before a story was checked. */
  defaultLang?: Lang;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function LintMyStory({ defaultLang = "de" }: LintMyStoryProps) {
  const [story, setStory] = useState("");
  const [crit, setCrit] = useState("");
  const [checkedStory, setCheckedStory] = useState("");
  const [checkedCrit, setCheckedCrit] = useState("");
  const [forceFor, setForceFor] = useState<string | null>(null);
  const [uiChoice, setUiChoice] = useState<UiLangChoice>("auto");
  const [filter, setFilter] = useState<Principle | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [allOpen, setAllOpen] = useState<boolean | null>(null);
  const [cardOpen, setCardOpen] = useState<Record<string, boolean>>({});
  const [spidrOpen, setSpidrOpen] = useState<boolean | null>(null);
  const [inputOpen, setInputOpen] = useState(true);
  const [resultOpen, setResultOpen] = useState(true);
  const [principlesOpen, setPrinciplesOpen] = useState(false);
  const [split, setSplit] = useState<SplitUndo | null>(null);
  const [copied, setCopied] = useState(false);
  const storyRef = useRef<HTMLTextAreaElement>(null);
  const critRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const pendingJump = useRef<Finding | null>(null);

  /* Optional: remember the input in this browser only. Off by default (REMEMBER_INPUT). */
  useEffect(() => {
    if (!REMEMBER_INPUT) return;
    try {
      const v = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
      if (v && typeof v.story === "string") {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from storage after mount
        setStory(v.story);
        setCrit(typeof v.crit === "string" ? v.crit : "");
      }
    } catch { /* storage not available */ }
  }, []);
  /* A link to #prinzipien (e.g. from the teaser) opens the principles and scrolls to them. */
  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash !== "#prinzipien") return;
      setPrinciplesOpen(true);
      requestAnimationFrame(() => document.getElementById("prinzipien")?.scrollIntoView?.());
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);
  const save = (st: string, cr: string) => {
    if (!REMEMBER_INPUT) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ story: st, crit: cr })); } catch { /* storage not available */ }
  };

  /* Empty story = everything „not checkable“, even after an earlier check. */
  const cStory = story.trim() ? checkedStory : "";
  const cCrit = story.trim() ? checkedCrit : "";
  const r = useMemo(() => analyze(cStory, cCrit, { force: forceFor !== null && forceFor === cStory }), [cStory, cCrit, forceFor]);
  const f = r.findings;
  const storyStale = story !== cStory;
  const critStale = crit !== cCrit;
  const lang: Lang = uiChoice !== "auto" ? uiChoice : r.hasStory ? r.lang : defaultLang;
  const U = UI[lang];

  const marks: Record<Field, Mark[]> = { story: [], criteria: [] };
  f.forEach((x) => {
    if (x.field === "story" ? storyStale : critStale) return;
    x.spans.forEach((sp) => marks[x.field].push({ start: sp.start, end: sp.end, kind: x.kind, act: x.id === active }));
  });

  const chipList = chipViews(r, lang);
  const defOpen = f.length <= 3;
  const allOpenNow = allOpen ?? defOpen;
  const spidrOpenNow = spidrOpen ?? allOpenNow;
  const shown = filter ? f.filter((x) => x.principle === filter) : f;
  const summary = summaryText(r, lang);
  const lead = r.hasStory ? leadText(r, lang) : "";
  const nCrit = parseCriteria(crit).length;
  const hasImproved = !!r.improved && r.improved.changed && !r.nonStory;

  const update = (st: string, cr: string) => {
    setStory(st); setCrit(cr); setActive(null); setSplit(null); save(st, cr);
  };

  const runCheck = () => {
    if (!story.trim()) return;
    setCheckedStory(story); setCheckedCrit(crit);
    setActive(null); setFilter(null); setCopied(false); setCardOpen({}); setAllOpen(null); setSpidrOpen(null); setResultOpen(true);
    const el = resultRef.current;
    setTimeout(() => {
      try {
        if (el && el.getBoundingClientRect().top > window.innerHeight * 0.6) {
          el.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" });
        }
      } catch { /* layout not available */ }
    }, 0);
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runCheck(); }
  };

  const onPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const t = e.clipboardData?.getData("text");
    if (!t) return;
    const sp = splitBlock(t);
    if (!sp) return;
    e.preventDefault();
    const el = e.currentTarget;
    const a = el.selectionStart ?? story.length;
    const b = el.selectionEnd ?? story.length;
    const ns = story.slice(0, a) + sp.story + story.slice(b);
    const nc = crit.trim() ? crit.replace(/\s+$/, "") + "\n" + sp.crit : sp.crit;
    setStory(ns); setCrit(nc); setActive(null);
    setSplit({ n: sp.n, prevStory: story, prevCrit: crit, raw: t, a, b });
    save(ns, nc);
  };

  const undoSplit = () => {
    if (!split) return;
    const ns = split.prevStory.slice(0, split.a) + split.raw + split.prevStory.slice(split.b);
    setStory(ns); setCrit(split.prevCrit); setSplit(null); save(ns, split.prevCrit);
  };

  /* Jump to the location: open the input if needed, focus the field, select the span if the field is unchanged. */
  const focusFinding = (x: Finding) => {
    const el = x.field === "criteria" ? critRef.current : storyRef.current;
    if (!el) return;
    const sp = x.spans[0];
    try {
      el.scrollIntoView?.({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
      el.focus({ preventScroll: true });
      const unchanged = x.field === "criteria" ? crit === cCrit : story === cStory;
      if (sp && unchanged) el.setSelectionRange(sp.start, sp.end);
      else el.setSelectionRange(el.value.length, el.value.length);
    } catch { /* not supported */ }
  };
  useEffect(() => {
    if (inputOpen && pendingJump.current) {
      const x = pendingJump.current;
      pendingJump.current = null;
      focusFinding(x);
    }
  });
  const jump = (x: Finding) => {
    setCardOpen((o) => ({ ...o, [cardKey(x)]: true }));
    setActive(x.id);
    if (!inputOpen) { pendingJump.current = x; setInputOpen(true); return; }
    focusFinding(x);
  };

  const copy = () => {
    const done = () => setCopied(true);
    try { navigator.clipboard.writeText(r.improved ? r.improved.plain : "").then(done, done); } catch { done(); }
  };

  const bothOpen = inputOpen && resultOpen;

  return (
    <div lang={lang} className={s.root}>
      <header className={s.header}>
        <div className={s.headerInner}>
          <a href="https://johannesvollmer.de" className={s.brand}>JOHANNES VOLLMER</a>
          <div className={s.headerRight}>
            <nav aria-label={U.pathAria} className={s.path}>
              <ol>
                <li><a href="https://johannesvollmer.de">johannesvollmer.de</a></li>
                <li aria-current="page">lintmystory</li>
              </ol>
            </nav>
            <div role="group" aria-label={U.langAria} className={s.langSwitch}>
              {([["auto", "Auto"], ["de", "DE"], ["en", "EN"]] as [UiLangChoice, string][]).map(([k, label]) => (
                <button key={k} type="button" aria-pressed={uiChoice === k} className={s.langBtn} onClick={() => setUiChoice(k)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className={s.main}>
        <div className={s.titleRow}>
          <h1 className={s.h1}>{U.h1}</h1>
          <Tooltip label={U.h1Tip}>
            <strong>{U.tagline}</strong>
            <br /><br />
            <strong>{U.privStrong}</strong> {U.privRest}
            <br /><br />
            {U.intro}
          </Tooltip>
        </div>

        <div className={s.columns}>
          <section aria-labelledby="eingabe-h" className={`${s.col} ${bothOpen ? s.colInput : s.colFull}`}>
            <h2 id="eingabe-h" className={s.h2}>
              <button type="button" className={s.sectionBtn} aria-expanded={inputOpen} aria-controls="lms-eingabe" onClick={() => setInputOpen(!inputOpen)}>
                <SectionToggleIcon open={inputOpen} />
                {U.input}
              </button>
            </h2>
            {!inputOpen && <p className={s.collapsedLine}>{story.trim() ? U.inputSum(shorten(story), nCrit) : U.noInput}</p>}
            {inputOpen && (
              <div id="lms-eingabe" className={s.inputBody}>
                <div className={s.field}>
                  <div className={s.fieldHead}>
                    <label htmlFor="lms-story" className={s.label}>{U.storyLabel}</label>
                    <Tooltip label={U.tipStory} alignRight />
                  </div>
                  <StoryEditor ref={storyRef} id="lms-story" value={story} marks={marks.story} placeholder={U.storyPh}
                    onChange={(v) => update(v, crit)} onKeyDown={onKey} onPaste={onPaste} />
                </div>
                <div className={s.field}>
                  <div className={s.fieldHead}>
                    <label htmlFor="lms-crit" className={s.label}>{U.critLabel}</label>
                    <Tooltip label={U.tipCrit} alignRight />
                  </div>
                  <CritEditor ref={critRef} id="lms-crit" value={crit} marks={marks.criteria} placeholder={U.critPh}
                    onChange={(v) => update(story, v)} onKeyDown={onKey} />
                </div>
                {split && (
                  <div role="status" className={s.splitStatus}>
                    <span>{U.splitDone(split.n)}</span>
                    <button type="button" className={s.linkBtn} onClick={undoSplit}>{U.undo}</button>
                  </div>
                )}
                <div className={s.checkRow}>
                  <button type="button" className={s.checkBtn} onClick={runCheck} disabled={!story.trim()}>{U.check}</button>
                  <Tooltip label={U.tipCheck} />
                </div>
                <div className={s.counterRow}>
                  <span className={s.counter} data-testid="counter">{U.counter(nCrit, story.length)}</span>
                </div>
              </div>
            )}
          </section>

          <section aria-labelledby="ergebnis-h" ref={resultRef} className={`${s.col} ${bothOpen ? s.colResult : s.colFull}`}>
            <h2 id="ergebnis-h" className={s.h2}>
              <button type="button" className={s.sectionBtn} aria-expanded={resultOpen} aria-controls="lms-ergebnis" onClick={() => setResultOpen(!resultOpen)}>
                <SectionToggleIcon open={resultOpen} />
                {U.result}
              </button>
            </h2>
            {!resultOpen && <p className={s.collapsedLine}>{r.hasStory ? summary : U.notChecked}</p>}
            {resultOpen && (
              <div id="lms-ergebnis" className={s.resultBody}>
                {r.hasStory && (storyStale || critStale) && (
                  <div role="status" className={s.stale}>
                    <span>{U.stale}</span>
                    <button type="button" className={s.btnSecondary} onClick={runCheck}>{U.recheck}</button>
                  </div>
                )}

                {!r.hasStory && (
                  <div className={s.empty} data-testid="empty-state">
                    <div className={s.titleRow}>
                      <p className={s.bigLine}>{story.trim() ? U.readyH : U.emptyH}</p>
                      <Tooltip label={story.trim() ? U.readyP : U.emptyP} />
                    </div>
                    <div className={s.stack8}>
                      <span className={s.checkedAgainst}>
                        {U.checkedAgainst}
                        <Tooltip label={U.emptyStatus} />
                      </span>
                      <ul className={s.chipRow} aria-label={U.checkedAgainst}>
                        {chipList.map((c) => (
                          <li key={c.key} className={s.chipStatic} aria-label={`${c.name}: ${c.statusWord}`} data-status={c.status}>
                            <StatusIcon status={c.status} />
                            <span aria-hidden="true">{c.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {r.hasStory && (
                  <div className={s.stack24}>
                    <div aria-live="polite" className={s.summaryBox}>
                      <div className={s.titleRow}>
                        <p className={s.bigLine} data-testid="summary">{summary}</p>
                        <Tooltip label={U.detected(r.lang)} />
                      </div>
                      <p className={s.text333}>{lead}</p>
                    </div>

                    <div className={s.stack12}>
                      <div role="group" aria-label={U.chipsAria} className={s.chipRow}>
                        {chipList.map((c) => {
                          const on = filter === c.key;
                          return (
                            <button key={c.key} type="button" className={s.chip} aria-pressed={on} data-status={c.status}
                              aria-label={U.chipAria(c.name, c.statusWord, on)} title={U.chipAria(c.name, c.statusWord, on)}
                              onClick={() => setFilter(on ? null : c.key)}>
                              <StatusIcon status={c.status} />
                              {c.label}
                            </button>
                          );
                        })}
                        <Tooltip label={U.legendAria} alignRight>
                          <span className={s.legend}>
                            <span><StatusIcon status="ok" size={12} />{U.stOk}</span>
                            <span><StatusIcon status="hin" size={12} />{U.stHin}</span>
                            <span><StatusIcon status="fra" size={12} />{U.stFra}</span>
                            <span><StatusIcon status="na" size={12} />{U.stNa}</span>
                            <span>{U.tapFilters2}</span>
                          </span>
                        </Tooltip>
                      </div>
                      {filter && (
                        <p className={s.filtered}>
                          {U.filteredBy} <span className={s.mono}>{CHIPS[lang][filter][0]}</span> ·{" "}
                          <button type="button" className={s.linkBtnInline} onClick={() => setFilter(null)}>{U.showAll}</button>
                        </p>
                      )}
                    </div>

                    {r.nonStory && (
                      <div className={s.nonStory} data-testid="non-story">
                        <p className={s.monoSignal}>{U.nonStorySignal(r.nonStory.signal)}</p>
                        <p className={s.p0}>{U.nonStoryText(r.nonStory.type)}</p>
                        <ul>{U.nonStoryList(r.nonStory.type).map((x, i) => <li key={i}>{x}</li>)}</ul>
                        <button type="button" className={s.btnSecondaryBig} onClick={() => setForceFor(cStory)}>{U.forceStory}</button>
                      </div>
                    )}

                    {!r.nonStory && (
                      <div className={s.stack12}>
                        <div className={s.rowBetween}>
                          <h3 className={s.h3}>{U.findingsH}</h3>
                          <div className={s.cardsTools}>
                            <button type="button" className={s.linkBtnIcon} aria-expanded={allOpenNow}
                              onClick={() => { setAllOpen(!allOpenNow); setCardOpen({}); setSpidrOpen(null); }}>
                              <ChevronIcon open={allOpenNow} />
                              {allOpenNow ? U.collapseAll : U.expandAll}
                            </button>
                            {hasImproved && <a className={s.linkStrong} href="#besser-h">{U.toImproved}</a>}
                          </div>
                        </div>
                        {shown.map((x) => {
                          const k = cardKey(x);
                          const open = cardOpen[k] ?? allOpenNow;
                          return (
                            <FindingCard key={x.id} finding={x} result={r} lang={lang} open={open} active={x.id === active}
                              onToggle={() => setCardOpen((o) => ({ ...o, [k]: !open }))} onJump={() => jump(x)} />
                          );
                        })}
                        {shown.length === 0 && <p className={s.boxNote}>{filter ? U.noCardsF : U.noCards}</p>}
                      </div>
                    )}

                    {!r.nonStory && r.spidr.length > 0 && (!filter || filter === "S") && (
                      <SpidrPanel techniques={r.spidr} lang={lang} open={spidrOpenNow} onToggle={() => setSpidrOpen(!spidrOpenNow)} />
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {r.hasStory && <Improved result={r} checkedStory={cStory} lang={lang} copied={copied} onCopy={copy} />}

        <Principles lang={lang} open={principlesOpen} onToggle={() => setPrinciplesOpen(!principlesOpen)} />
      </main>

      <footer className={s.footer}>
        <div className={s.footerInner}>
          <span>{U.foot1}</span>
          <span>{U.foot2}</span>
        </div>
      </footer>
    </div>
  );
}
