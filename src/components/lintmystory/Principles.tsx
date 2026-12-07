"use client";
import { PRINCIPLES } from "@/lib/lintmystory/principles";
import type { Lang } from "@/lib/lintmystory";
import { UI } from "./i18n";
import { SectionToggleIcon } from "./Icons";
import { Tooltip } from "./Tooltip";
import s from "./LintMyStory.module.css";

export function Principles({ lang, open, onToggle }: { lang: Lang; open: boolean; onToggle: () => void }) {
  const U = UI[lang];
  return (
    <section aria-labelledby="prinz-h" id="prinzipien" className={s.principles}>
      <h2 id="prinz-h" className={s.h2Big}>
        <button type="button" className={`${s.sectionBtn} ${s.sectionBtnBig}`} aria-expanded={open} aria-controls="prinz-liste" onClick={onToggle}>
          <SectionToggleIcon open={open} size={20} />
          {U.prinH}
        </button>
        <Tooltip label={U.prinIntro} />
      </h2>
      {open && (
        <div id="prinz-liste" className={s.prinGrid}>
          {PRINCIPLES[lang].map((p) => (
            <article key={p.code} className={s.prinCard}>
              <span className={s.code}>{p.code}</span>
              <h3 className={s.prinName}>{p.name}</h3>
              <p className={s.text333}>{p.text}</p>
              <div className={s.prinChecks}>
                <span className={s.label12Dark}>{U.prinChecks}</span>
                <ul>{p.checks.map((c, i) => <li key={i}>{c}</li>)}</ul>
              </div>
              <div className={s.prinHuman}>
                <span className={s.label12Dark}>{U.prinHuman}</span>
                <ul>{p.human.map((c, i) => <li key={i}>{c}</li>)}</ul>
              </div>
              <p className={s.prinSource}>
                {U.source} {p.source}
                {p.url && (
                  <>
                    {" · "}
                    <a href={p.url} target="_blank" rel="noopener noreferrer">{U.prinLink}</a>
                  </>
                )}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
